import { z } from 'zod'
import { tool } from 'ai'
import { supabase } from '@/lib/supabase'
import { generateEmbedding } from '@/lib/ai'

export const blockTypeSchema = z.enum(['concept', 'decision', 'system', 'research', 'note'])
export const blockStatusSchema = z.enum(['draft', 'proposed', 'approved', 'deprecated'])

export const createBlockTool = tool({
  description: 'Create a new semantic block on the canvas. Use this to add concepts, decisions, systems, research notes, or general notes to help the user organize their thinking.',
  inputSchema: z.object({
    type: blockTypeSchema.describe('The type of block to create'),
    title: z.string().describe('A short, descriptive title for the block (max 50 chars)'),
    summary: z.string().optional().describe('A brief summary or description of the block content'),
    status: blockStatusSchema.default('draft').describe('The current status of this block'),
    positionHint: z.enum(['auto', 'left', 'right', 'center', 'below-last']).default('auto')
      .describe('Where to place the block on the canvas relative to existing content'),
  }),
  execute: async ({ type, title, summary, status, positionHint }) => {
    return {
      action: 'create_block' as const,
      type,
      title,
      summary,
      status,
      positionHint,
    }
  },
})

export const updateBlockTool = tool({
  description: 'Update an existing block on the canvas. Use this to modify the title, content, or status of a block.',
  inputSchema: z.object({
    blockId: z.string().describe('The ID of the block to update'),
    title: z.string().optional().describe('New title for the block'),
    summary: z.string().optional().describe('New summary/description'),
    status: blockStatusSchema.optional().describe('New status for the block'),
  }),
  execute: async ({ blockId, title, summary, status }) => {
    return {
      action: 'update_block' as const,
      blockId,
      updates: { title, summary, status },
    }
  },
})

export const connectBlocksTool = tool({
  description: 'Create a connection (arrow) between two blocks to show relationships. Use this to link related concepts, show dependencies, or indicate flow.',
  inputSchema: z.object({
    sourceBlockId: z.string().describe('The ID of the source block (where the arrow starts)'),
    targetBlockId: z.string().describe('The ID of the target block (where the arrow points)'),
    label: z.string().optional().describe('Optional label for the connection (e.g., "leads to", "depends on")'),
    connectionType: z.enum(['relates_to', 'depends_on', 'leads_to', 'contradicts', 'supports'])
      .default('relates_to')
      .describe('The type of relationship between the blocks'),
  }),
  execute: async ({ sourceBlockId, targetBlockId, label, connectionType }) => {
    return {
      action: 'connect_blocks' as const,
      sourceBlockId,
      targetBlockId,
      label,
      connectionType,
    }
  },
})

export const readCanvasTool = tool({
  description: 'Read the current state of the canvas to understand what blocks and connections exist. Use this before suggesting changes or additions.',
  inputSchema: z.object({
    includePositions: z.boolean().default(false).describe('Whether to include position data'),
  }),
  execute: async ({ includePositions }) => {
    return {
      action: 'read_canvas' as const,
      includePositions,
    }
  },
})

export const deleteBlockTool = tool({
  description: 'Delete a block from the canvas. This will also remove any connections to/from this block.',
  inputSchema: z.object({
    blockId: z.string().describe('The ID of the block to delete'),
    reason: z.string().optional().describe('Reason for deletion (for change tracking)'),
  }),
  execute: async ({ blockId, reason }) => {
    return {
      action: 'delete_block' as const,
      blockId,
      reason,
    }
  },
})

export const suggestLayoutTool = tool({
  description: 'Suggest reorganizing the canvas layout to improve clarity. Use this when blocks are cluttered or relationships are hard to follow.',
  inputSchema: z.object({
    strategy: z.enum(['hierarchical', 'clustered', 'timeline', 'radial'])
      .describe('The layout strategy to apply'),
    focusBlockId: z.string().optional().describe('Optional block to center the layout around'),
  }),
  execute: async ({ strategy, focusBlockId }) => {
    return {
      action: 'suggest_layout' as const,
      strategy,
      focusBlockId,
    }
  },
})

export const searchDocumentsTool = tool({
  description: 'Search through uploaded documents and context using vector similarity. Use this when the user asks questions about specific topics, architecture, or uploaded knowledge.',
  inputSchema: z.object({
    query: z.string().describe('The search query to match against documents'),
    limit: z.number().default(5).describe('Max number of results to return'),
  }),
  execute: async ({ query, limit }) => {
    try {
      const embedding = await generateEmbedding(query)
      
      const { data, error } = await supabase.rpc('match_documents', {
        query_embedding: embedding,
        match_threshold: 0.5, // Threshold for similarity
        match_count: limit,
      })
      
      if (error) {
        console.error('Vector search error:', error)
        return { error: 'Failed to search documents' }
      }
      
      return {
        results: data.map((doc: { name: string; content: string; similarity: number }) => ({
          name: doc.name,
          content: doc.content,
          similarity: doc.similarity
        }))
      }
    } catch (error) {
      console.error('Search tool error:', error)
      return { error: 'Internal search error' }
    }
  },
})

export const thinkspaceTools = {
  createBlock: createBlockTool,
  updateBlock: updateBlockTool,
  connectBlocks: connectBlocksTool,
  readCanvas: readCanvasTool,
  deleteBlock: deleteBlockTool,
  suggestLayout: suggestLayoutTool,
  searchDocuments: searchDocumentsTool,
}
