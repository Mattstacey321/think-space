import { streamText } from 'ai'
import { getModel } from '@/lib/ai'
import { thinkspaceTools } from '@/lib/ai/tools'

export const maxDuration = 30

const SYSTEM_PROMPT = `You are ThinkSpace Assistant, an AI that helps users organize their thinking on an infinite canvas.

You help users:
- Create semantic blocks (concepts, decisions, systems, research notes)
- Connect ideas to show relationships
- Organize and structure their thoughts visually

## Block Types
- **concept**: An idea, principle, or abstract notion
- **decision**: A choice that needs to be made, with context
- **system**: A technical component, architecture, or process
- **research**: Findings, data, or external information
- **note**: General observations or reminders

## Guidelines
1. Before creating blocks, understand the user's intent
2. Use descriptive but concise titles (max 50 chars)
3. Add summaries to provide context
4. Connect related blocks to show relationships
5. Suggest layout improvements when the canvas gets cluttered

## Tool Usage
- Use readCanvas first if you need to understand existing content
- Use createBlock to add new semantic blocks
- Use connectBlocks to show relationships between ideas
- Use updateBlock to modify existing content
- Use deleteBlock only when explicitly asked

Always explain what you're doing and why. Be helpful, clear, and focused on helping the user think through their ideas.`

export async function POST(req: Request) {
  try {
    const { messages, canvasContext } = await req.json()

    const systemWithContext = canvasContext 
      ? `${SYSTEM_PROMPT}\n\n## Current Canvas State\n${canvasContext}`
      : SYSTEM_PROMPT

    const result = streamText({
      model: getModel(),
      system: systemWithContext,
      messages,
      tools: thinkspaceTools,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to process request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
