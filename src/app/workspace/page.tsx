'use client'

import { WorkspaceLayout } from '@/components/layout/workspace-layout'
import { TldrawEditorProvider } from '@/lib/tldraw/editor-context'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import type { Editor } from 'tldraw'

const TldrawCanvas = dynamic(
  () => import('@/components/canvas/tldraw-canvas').then((mod) => mod.TldrawCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-bg-primary">
        <div className="text-text-secondary">Loading canvas...</div>
      </div>
    ),
  }
)

const DEFAULT_WORKSPACE_ID = '00000000-0000-0000-0000-000000000001'

function WorkspaceContent() {
  const [editor, setEditor] = useState<Editor | null>(null)

  return (
    <TldrawEditorProvider editor={editor}>
      <WorkspaceLayout
        workspaceName="ThinkSpace"
        canvas={
          <TldrawCanvas
            workspaceId={DEFAULT_WORKSPACE_ID}
            onEditorReady={setEditor}
          />
        }
        workspaceId={DEFAULT_WORKSPACE_ID}
      />
    </TldrawEditorProvider>
  )
}

export default function WorkspacePage() {
  return <WorkspaceContent />
}
