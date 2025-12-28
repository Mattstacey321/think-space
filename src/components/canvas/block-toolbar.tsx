'use client'

import { Button } from '@/components/ui/button'
import { useTldrawEditorOptional } from '@/lib/tldraw/editor-context'
import { BLOCK_COLORS, BlockType } from '@/lib/tldraw/shapes/semantic-block-util'
import { cn } from '@/lib/utils'
import { usePanelStore } from '@/stores/panel-store'
import { BookOpen, GitBranch, Hand, Lightbulb, PlusSquare, Server, Sparkles, StickyNote } from 'lucide-react'
import { createShapeId } from 'tldraw'

const BLOCK_TYPES = [
  { type: 'concept' as BlockType, label: 'Concept', icon: Lightbulb, color: BLOCK_COLORS.concept.border },
  { type: 'decision' as BlockType, label: 'Decision', icon: GitBranch, color: BLOCK_COLORS.decision.border },
  { type: 'system' as BlockType, label: 'System', icon: Server, color: BLOCK_COLORS.system.border },
  { type: 'research' as BlockType, label: 'Research', icon: BookOpen, color: BLOCK_COLORS.research.border },
  { type: 'note' as BlockType, label: 'Note', icon: StickyNote, color: BLOCK_COLORS.note.border },
]

export function BlockToolbar() {
  const editor = useTldrawEditorOptional()
  const { activePanelId, togglePanel } = usePanelStore();

  const handleCreateEmptyBlock = () => {
    if (!editor) {
      console.warn('Editor not ready')
      return
    }

    const viewportCenter = editor.getViewportScreenCenter()
    const pagePoint = editor.screenToPage(viewportCenter)

    const id = createShapeId()
    editor.createShape({
      id,
      type: 'empty-block',
      x: pagePoint.x - 140,
      y: pagePoint.y - 60,
      meta: {
        createdBy: 'user',
        createdAt: Date.now(),
      },
    })

    editor.select(id)
  }

  const handleCreateFrame = () => {
    if (!editor) {
      console.warn('Editor not ready')
      return
    }

    const viewportCenter = editor.getViewportScreenCenter()
    const pagePoint = editor.screenToPage(viewportCenter)

    const frameId = createShapeId()
    editor.createShapes([{
      id: frameId,
      type: 'frame',
      x: pagePoint.x - 250,
      y: pagePoint.y - 200,
      props: {
        w: 500,
        h: 400,
        name: 'New Container',
      }
    }])

    editor.select(frameId)
  }

  const handleCreateAIFrame = () => {
    if (!editor) {
      console.warn('Editor not ready')
      return
    }

    const viewportCenter = editor.getViewportScreenCenter()
    const pagePoint = editor.screenToPage(viewportCenter)

    const frameId = createShapeId()
    editor.createShape({
      id: frameId,
      type: 'ai-frame',
      x: pagePoint.x - 300,
      y: pagePoint.y - 250,
      props: {
        w: 600,
        h: 500,
        name: 'AI Container',
        aiPrompt: '',
        isProcessing: false,
      },
    })

    editor.select(frameId)
  }

  return (
    <div className="flex flex-row gap-2 p-2 bg-surface-card border border-border-default rounded-full shadow-lg items-center">
      <Button
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-full hover:bg-surface-card-muted transition-colors"
        onClick={() => {

        }}
        title="Hand"
      >
        <Hand className="h-5 w-5" style={{ color: '#6B7280' }} />
      </Button>

      <div className="w-px h-6 bg-border-default" />

      <Button
        key='empty-block'
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-full hover:bg-surface-card-muted transition-colors"
        onClick={() => handleCreateEmptyBlock()}
        title="Empty Block"
      >
        <PlusSquare className="h-5 w-5" style={{ color: '#6B7280' }} />
      </Button>

      {/* {BLOCK_TYPES.map(({ type, label, icon: Icon, color }) => (
        <Button
          key={type}
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-full hover:bg-surface-card-muted transition-colors"
          onClick={() => handleCreateBlock(type)}
          title={label}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </Button>
      ))} */}

      <div className="w-px h-6 bg-border-default" />

      {/* <Button
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-full hover:bg-surface-card-muted transition-colors"
        onClick={handleCreateFrame}
        title="Frame"
      >
        <LayoutGrid className="h-5 w-5" style={{ color: '#6B7280' }} />
      </Button> */}

      <Button
        variant="ghost"
        size="icon"
        className={
          cn("h-10 w-10 rounded-full hover:bg-surface-card-muted transition-colors", activePanelId === 'CHAT' ? "bg-linear-to-br from-purple-50 to-violet-50" : "")
        }
        onClick={() => togglePanel('CHAT')}
        title="AI Frame"
      >
        <Sparkles className="h-5 w-5" style={{ color: '#8B5CF6' }} />
      </Button>
    </div>
  )
}
