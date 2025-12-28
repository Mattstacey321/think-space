import { createOpenAI } from '@ai-sdk/openai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { embed, type LanguageModel } from 'ai'

export type ModelProvider = 'openai' | 'google'
export type ModelId = 'gpt-4o' | 'gpt-4o-mini' | 'gemini-1.5-pro' | 'gemini-2.0-flash'

interface ModelConfig {
  provider: ModelProvider
  modelId: string
}

const MODEL_MAP: Record<ModelId, ModelConfig> = {
  'gpt-4o': { provider: 'openai', modelId: 'gpt-4o' },
  'gpt-4o-mini': { provider: 'openai', modelId: 'gpt-4o-mini' },
  'gemini-1.5-pro': { provider: 'google', modelId: 'gemini-1.5-pro' },
  'gemini-2.0-flash': { provider: 'google', modelId: 'gemini-2.0-flash-exp' },
}

export function getModel(modelId?: ModelId): LanguageModel {
  const selectedModel = modelId || (process.env.DEFAULT_AI_MODEL as ModelId) || 'gpt-4o'
  const config = MODEL_MAP[selectedModel]

  if (!config) {
    throw new Error(`Unknown model: ${selectedModel}`)
  }

  switch (config.provider) {
    case 'openai': {
      const openai = createOpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      })
      return openai(config.modelId)
    }
    case 'google': {
      const google = createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      })
      return google(config.modelId)
    }
    default:
      throw new Error(`Unknown provider: ${config.provider}`)
  }
}

export function getAvailableModels(): ModelId[] {
  const available: ModelId[] = []
  
  if (process.env.OPENAI_API_KEY) {
    available.push('gpt-4o', 'gpt-4o-mini')
  }
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    available.push('gemini-1.5-pro', 'gemini-2.0-flash')
  }
  
  return available
}

export async function generateEmbedding(value: string): Promise<number[]> {
  // Use OpenAI for embeddings as it's the industry standard for RAG
  // regardless of which chat model is selected
  const openai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })
  
  const model = openai.embedding('text-embedding-3-small')
  
  const { embedding } = await embed({
    model,
    value,
  })
  
  return embedding
}
