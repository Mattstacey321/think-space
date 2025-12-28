export type AppState = {
  viewBackgroundColor?: string
  scrollX?: number
  scrollY?: number
  height?: number
  width?: number
  zoom?: { value: number }
  [key: string]: unknown
}

export type BlockType = 'concept' | 'decision' | 'system' | 'research' | 'note'
export type BlockStatus = 'draft' | 'proposed' | 'approved' | 'deprecated'

export interface SemanticBlock {
  id: string
  workspaceId: string
  type: BlockType
  status: BlockStatus
  title: string
  summary: string
  positionX: number
  positionY: number
  width: number
  height: number
  createdAt: string
  updatedAt: string
}

export interface BlockConnection {
  id: string
  workspaceId: string
  sourceBlockId: string
  targetBlockId: string
  label: string | null
  connectionType: string
  createdAt: string
}

export interface Workspace {
  id: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}
