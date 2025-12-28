'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTldrawEditorOptional } from '@/lib/tldraw/editor-context'
import { BlockStatus, BlockType, SemanticBlockShape } from '@/lib/tldraw/shapes/semantic-block-util'
import { cn } from '@/lib/utils'
import { FileText, Loader2, MessageSquare, Send, Sparkles, Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createShapeId, TLShape } from 'tldraw'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  toolCalls?: ToolCall[]
}

interface ToolCall {
  name: string
  args: Record<string, unknown>
  result?: unknown
}

interface ChatSidebarProps {
  workspaceId: string,
  onToggle: () => void
}

export function ChatSidebar({ workspaceId, onToggle }: ChatSidebarProps) {
  const editor = useTldrawEditorOptional()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I can help you create and organize ideas on your canvas. Try asking me to:\n\n• Create a concept block\n• Add a decision with pros/cons\n• Connect two ideas\n• Summarize the canvas\n\nThe AI can now interact directly with your tldraw canvas.',
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [uploadFiles, setUploadFiles] = useState<File[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingContent])

  const getCanvasContext = () => {
    if (!editor) return 'Canvas is empty.'

    const shapes = editor.getCurrentPageShapes()
    const semanticBlocks = shapes.filter(
      (s): s is SemanticBlockShape => s.type === 'semantic-block'
    )

    if (semanticBlocks.length === 0) return 'The canvas is currently empty of semantic blocks.'

    const contextLines = ['### Current Canvas Blocks:']

    semanticBlocks.forEach((shape) => {
      const { blockType, title, status } = shape.props
      contextLines.push(
        `- [${blockType}] "${title}" (Status: ${status}) (ID: ${shape.id})`
      )
    })

    return contextLines.join('\n')
  }

  const handleToolAction = (
    action: string,
    args: Record<string, unknown>
  ): { success: boolean; message: string } => {
    if (!editor) return { success: false, message: 'Editor not ready' }

    try {
      switch (action) {
        case 'create_block': {
          const type = args.type as BlockType
          const validTypes: BlockType[] = ['concept', 'decision', 'system', 'research', 'note']

          if (!validTypes.includes(type)) {
            return { success: false, message: `Invalid block type: ${args.type}` }
          }

          const viewportCenter = editor.getViewportScreenCenter()
          const pagePoint = editor.screenToPage(viewportCenter)

          const id = createShapeId()
          editor.createShape({
            id,
            type: 'semantic-block',
            x: pagePoint.x - 140 + Math.random() * 100,
            y: pagePoint.y - 60 + Math.random() * 100,
            props: {
              blockType: type,
              title: (args.title as string) || `New ${type}`,
              summary: (args.summary as string) || '',
              status: (args.status as BlockStatus) || 'draft',
              w: 280,
              h: 120,
            },
          })

          editor.select(id)
          return { success: true, message: `Created ${type} block with ID: ${id}` }
        }

        case 'update_block': {
          const blockId = args.blockId as string
          const updates = (args.updates as Record<string, unknown>) || {}

          const shape = editor.getShape(blockId as TLShape['id'])
          if (!shape || shape.type !== 'semantic-block') {
            return { success: false, message: `Block ${blockId} not found` }
          }

          editor.updateShape({
            id: shape.id,
            type: 'semantic-block',
            props: updates,
          })

          return { success: true, message: `Updated block ${blockId}` }
        }

        case 'delete_block': {
          const blockId = args.blockId as string
          const shape = editor.getShape(blockId as TLShape['id'])

          if (!shape) {
            return { success: false, message: `Block ${blockId} not found` }
          }

          editor.deleteShapes([shape.id])
          return { success: true, message: `Deleted block ${blockId}` }
        }

        case 'read_canvas':
          return { success: true, message: 'Canvas context read successfully.' }

        default:
          return { success: false, message: `Unknown tool action: ${action}` }
      }
    } catch (e) {
      console.error('Tool execution error:', e)
      return { success: false, message: `Error executing ${action}: ${(e as Error).message}` }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setStreamingContent('')

    abortControllerRef.current = new AbortController()

    try {
      const canvasContext = getCanvasContext()

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          canvasContext,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader')

      const decoder = new TextDecoder()
      let fullContent = ''
      const toolCalls: ToolCall[] = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(Boolean)

        for (const line of lines) {
          if (line.startsWith('0:')) {
            const text = line.slice(2).replace(/^"|"$/g, '')
            fullContent += text
            setStreamingContent(fullContent)
          } else if (line.startsWith('9:')) {
            try {
              const toolData = JSON.parse(line.slice(2))
              if (toolData && typeof toolData === 'object') {
                const action = toolData.action
                const result = handleToolAction(action, toolData)

                toolCalls.push({
                  name: action || 'unknown',
                  args: toolData,
                  result: result,
                })
              }
            } catch {
              continue
            }
          }
        }
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: fullContent || 'I processed your request.',
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
      }

      setMessages((prev) => [...prev, assistantMessage])
      setStreamingContent('')
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        return
      }
      console.error('Chat error:', error)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please make sure you have configured your API keys in .env.local',
        },
      ])
    } finally {
      setIsLoading(false)
      setStreamingContent('')
      abortControllerRef.current = null
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadFiles(Array.from(e.target.files))
    }
  }

  const handleUpload = async () => {
    if (uploadFiles.length === 0) return
    setIsUploading(true)
    try {
      const fileContents = await Promise.all(uploadFiles.map(async file => {
        const text = await file.text()
        return { name: file.name, content: text }
      }))

      const res = await fetch('/api/documents', {
        method: 'POST',
        body: JSON.stringify({ workspaceId, files: fileContents })
      })

      if (!res.ok) throw new Error('Upload failed')

      setIsUploadOpen(false)
      setUploadFiles([])
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I've processed ${fileContents.length} document(s). I can now answer questions about them using the search tool.`
      }])
    } catch (err) {
      console.error(err)
      alert('Failed to upload documents')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="absolute top-0 bottom-0 right-0 w-80 flex flex-col overflow-hidden bg-surface-card rounded-md">
      <div className="flex items-center justify-between border-b border-border-default px-4 py-3 bg-surface-card h-11 shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-accent-primary" />
          <span className="text-sm font-medium text-text-primary">Assistant</span>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onToggle()}>
          <X className="h-4 w-4 text-text-secondary" />
        </Button>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className="flex h-full flex-col relative" data-workspace-id={workspaceId}>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm',
                  message.role === 'user'
                    ? 'ml-8 bg-accent-primary text-white'
                    : 'mr-8 bg-surface-card-muted text-text-primary'
                )}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
                {message.toolCalls && message.toolCalls.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-border-default">
                    {message.toolCalls.map((tc, i) => (
                      <div key={i} className="flex flex-col gap-1 text-xs text-text-secondary mb-2 last:mb-0">
                        <div className="flex items-center gap-1 font-medium">
                          <Sparkles className="h-3 w-3" />
                          <span>{tc.name}</span>
                        </div>
                        <div className="pl-4 opacity-80">
                          {tc.name === 'search_documents' ? (
                            <span>Found relevant context</span>
                          ) : (
                            <span>{JSON.stringify(tc.result).slice(0, 100)}{JSON.stringify(tc.result).length > 100 ? '...' : ''}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {streamingContent && (
              <div className="mr-8 rounded-lg bg-surface-card-muted px-3 py-2 text-sm text-text-primary">
                <div className="whitespace-pre-wrap">{streamingContent}</div>
              </div>
            )}

            {isLoading && !streamingContent && (
              <div className="mr-8 rounded-lg bg-surface-card-muted px-3 py-2">
                <Loader2 className="h-4 w-4 animate-spin text-text-tertiary" />
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-border-default p-3 bg-surface-card">
            <div className="flex gap-2 items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0 hover:bg-surface-card-muted"
                onClick={() => setIsUploadOpen(true)}
                title="Upload Context"
              >
                <Upload className="h-4 w-4 text-text-secondary" />
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={editor ? "Ask to create blocks..." : "Connecting to editor..."}
                disabled={isLoading || !editor}
                className="flex-1 bg-bg-secondary border-none text-sm"
              />
              <Button type="submit" disabled={isLoading || !input.trim() || !editor} size="icon" className="shrink-0 h-9 w-9">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {isUploadOpen && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="w-full max-w-sm bg-surface-card rounded-lg shadow-xl border border-border-default overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-border-default">
                  <h3 className="font-medium text-sm">Upload Context</h3>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsUploadOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="p-4 space-y-4">
                  <div
                    className="border-2 border-dashed border-border-default rounded-lg p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-surface-card-muted transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-8 w-8 text-text-tertiary" />
                    <span className="text-sm text-text-secondary">Click to select files (txt, md)</span>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept=".txt,.md,.json,.csv"
                    onChange={handleFileSelect}
                  />

                  {uploadFiles.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {uploadFiles.map((file, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-text-primary bg-surface-card-muted p-2 rounded">
                          <FileText className="h-4 w-4" />
                          <span className="flex-1 truncate">{file.name}</span>
                          <span className="text-xs text-text-tertiary">{(file.size / 1024).toFixed(1)}kb</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button className="w-full" disabled={uploadFiles.length === 0 || isUploading} onClick={handleUpload}>
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Import Documents'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>

  )
}
