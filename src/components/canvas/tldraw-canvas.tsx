'use client'

import dynamic from 'next/dynamic'
import type { Editor } from 'tldraw'

const TldrawCanvasInner = dynamic(
  () => import('./tldraw-canvas-inner').then((mod) => mod.TldrawCanvasInner),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-bg-primary">
        <div className="text-text-secondary">Loading canvas...</div>
      </div>
    ),
  }
)

interface TldrawCanvasProps {
  workspaceId: string
  onEditorReady?: (editor: Editor) => void
}

export function TldrawCanvas({ workspaceId, onEditorReady }: TldrawCanvasProps) {
  return <TldrawCanvasInner workspaceId={workspaceId} onEditorReady={onEditorReady} />
}
