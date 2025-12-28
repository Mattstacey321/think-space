'use client'

import { loadCanvasState, saveCanvasState } from '@/lib/canvas-persistence'
import { SemanticBlockUtil } from '@/lib/tldraw/shapes/semantic-block-util'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Editor, getSnapshot, loadSnapshot, TLComponents, Tldraw } from 'tldraw'
import 'tldraw/tldraw.css'
import { BlockToolbar } from './block-toolbar'

const customShapeUtils = [SemanticBlockUtil]

const customComponents: TLComponents = {
  Toolbar: null,
  MainMenu: null,
  ZoomMenu: null,
  StylePanel: null,
  PageMenu: null,
  ActionsMenu: null,
  ContextMenu: null,
  MenuPanel: null,
}

interface TldrawCanvasInnerProps {
  workspaceId: string
  onEditorReady?: (editor: Editor) => void
}

export function TldrawCanvasInner({ workspaceId, onEditorReady }: TldrawCanvasInnerProps) {
  const [editor, setEditor] = useState<Editor | null>(null)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isLoadingRef = useRef(false)

  const handleMount = useCallback(
    (editorInstance: Editor) => {
      setEditor(editorInstance)
      onEditorReady?.(editorInstance)

      isLoadingRef.current = true
      loadCanvasState(workspaceId).then((result) => {
        if (result.data?.tldrawSnapshot) {
          try {
            loadSnapshot(editorInstance.store, result.data.tldrawSnapshot)
          } catch (err) {
            console.error('Failed to load snapshot:', err)
          }
        }
        isLoadingRef.current = false
      })
    },
    [workspaceId, onEditorReady]
  )

  useEffect(() => {
    if (!editor) return

    const handleChange = () => {
      if (isLoadingRef.current) return

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }

      saveTimeoutRef.current = setTimeout(() => {
        const snapshot = getSnapshot(editor.store)
        saveCanvasState(workspaceId, {
          tldrawSnapshot: snapshot,
          appState: {},
        }).catch((err) => console.error('Autosave failed:', err))
      }, 2000)
    }

    const unsubscribe = editor.store.listen(handleChange, { scope: 'document' })

    return () => {
      unsubscribe()
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [editor, workspaceId])

  return (
    <div className="h-full w-full relative" data-workspace-id={workspaceId}>
      <Tldraw
        shapeUtils={customShapeUtils}
        components={customComponents}
        onMount={handleMount}
      />
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40">
        <BlockToolbar />
      </div>
    </div>
  )
}
