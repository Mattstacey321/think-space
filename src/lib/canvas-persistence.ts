import { supabase } from '@/lib/supabase'
import type { AppState } from '@/types/canvas'
import type { TLEditorSnapshot } from 'tldraw'

export interface CanvasSnapshot {
  appState: Partial<AppState>
  tldrawSnapshot?: TLEditorSnapshot
}

export async function saveCanvasState(
  workspaceId: string,
  snapshot: CanvasSnapshot
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from('canvas_states')
    .upsert(
      {
        workspace_id: workspaceId,
        excalidraw_data: {
          tldrawSnapshot: snapshot.tldrawSnapshot,
        },
        app_state: snapshot.appState,
      },
      { onConflict: 'workspace_id' }
    )

  if (error) {
    console.error('Failed to save canvas state:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

export async function loadCanvasState(
  workspaceId: string
): Promise<{ data: CanvasSnapshot | null; error?: string }> {
  const { data, error } = await supabase
    .from('canvas_states')
    .select('excalidraw_data, app_state')
    .eq('workspace_id', workspaceId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return { data: null }
    }
    console.error('Failed to load canvas state:', error)
    return { data: null, error: error.message }
  }

  if (!data) {
    return { data: null }
  }

  return {
    data: {
      appState: data.app_state || {},
      tldrawSnapshot: data.excalidraw_data?.tldrawSnapshot as TLEditorSnapshot | undefined,
    },
  }
}

export async function deleteCanvasState(
  workspaceId: string
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from('canvas_states')
    .delete()
    .eq('workspace_id', workspaceId)

  if (error) {
    console.error('Failed to delete canvas state:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}
