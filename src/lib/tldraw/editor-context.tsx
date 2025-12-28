'use client'

import { createContext, useContext } from 'react'
import type { Editor } from 'tldraw'

const TldrawEditorContext = createContext<Editor | null>(null)

export function TldrawEditorProvider({
  editor,
  children,
}: {
  editor: Editor | null
  children: React.ReactNode
}) {
  return (
    <TldrawEditorContext.Provider value={editor}>
      {children}
    </TldrawEditorContext.Provider>
  )
}

export function useTldrawEditor(): Editor {
  const context = useContext(TldrawEditorContext)
  if (!context) {
    throw new Error('useTldrawEditor must be used within TldrawEditorProvider')
  }
  return context
}

export function useTldrawEditorOptional(): Editor | null {
  return useContext(TldrawEditorContext)
}

export { TldrawEditorContext }
