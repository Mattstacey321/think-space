import { generateEmbedding } from '@/lib/ai'
import { supabase } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { workspaceId, files } = await req.json()
    
    if (!files || !Array.isArray(files)) {
      return NextResponse.json({ error: 'Invalid files' }, { status: 400 })
    }

    const results = []

    for (const file of files) {
      const { name, content } = file
      // Simple chunking by paragraphs, max 1000 chars
      const chunks = chunkText(content, 1000)
      
      for (let i = 0; i < chunks.length; i++) {
        const chunkContent = chunks[i]
        const embedding = await generateEmbedding(chunkContent)
        
        const { error } = await supabase.from('documents').insert({
          workspace_id: workspaceId,
          name,
          content: chunkContent,
          chunk_index: i,
          embedding
        })
        
        if (error) {
           console.error('Supabase insert error:', error)
           throw error
        }
      }
      results.push({ name, chunks: chunks.length })
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Failed to process documents' }, { status: 500 })
  }
}

function chunkText(text: string, maxChar = 1000): string[] {
  const chunks: string[] = []
  let currentChunk = ''
  
  // Split by double newline (paragraphs) first
  const paragraphs = text.split(/\n\s*\n/)
  
  for (const p of paragraphs) {
    if (currentChunk.length + p.length + 2 > maxChar) {
      if (currentChunk) chunks.push(currentChunk)
      
      // If the paragraph itself is too long, split by sentences or hard limit
      if (p.length > maxChar) {
         let remaining = p
         while (remaining.length > 0) {
            chunks.push(remaining.slice(0, maxChar))
            remaining = remaining.slice(maxChar)
         }
         currentChunk = ''
      } else {
        currentChunk = p
      }
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + p
    }
  }
  
  if (currentChunk) chunks.push(currentChunk)
  return chunks
}
