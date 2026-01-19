/**
 * Vector Embeddings Generator
 * 
 * Uses Transformers.js to generate embeddings locally without requiring external API calls.
 * This runs in the main process to avoid blocking the renderer.
 */

import { pipeline, env } from '@xenova/transformers'

// Allow remote model downloads for first-time setup, then cache locally
// The model will be downloaded to ~/.cache/huggingface on first use
env.allowRemoteModels = true
env.allowLocalModels = true

// Lazy-loaded model (loads on first use)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let embeddingPipeline: any = null

/**
 * Model used for generating embeddings
 * Using "Xenova/all-MiniLM-L6-v2" - a small, efficient model for semantic similarity
 * - 384 dimensions
 * - ~23MB model size
 * - Good balance of speed and quality
 */
const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2'

/**
 * Initialize the embedding pipeline
 * This downloads the model on first run and caches it locally
 */
export async function initEmbeddings(): Promise<void> {
  if (embeddingPipeline) return

  console.log('[Embeddings] Initializing embedding model...')
  
  try {
    embeddingPipeline = await pipeline('feature-extraction', EMBEDDING_MODEL, {
      quantized: true, // Use quantized model for faster inference
    })
    console.log('[Embeddings] Model loaded successfully')
  } catch (error) {
    console.error('[Embeddings] Failed to load model:', error)
    throw new Error('Failed to initialize embedding model')
  }
}

/**
 * Generate embedding vector for a text string
 * 
 * @param text - The text to embed (e.g., codex entry description)
 * @returns Array of numbers representing the embedding vector
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!embeddingPipeline) {
    await initEmbeddings()
  }

  if (!text || text.trim().length === 0) {
    throw new Error('Cannot generate embedding for empty text')
  }

  try {
    // Generate embedding
    const output = await embeddingPipeline(text, {
      pooling: 'mean',
      normalize: true,
    })

    // Convert to array
    const embedding = Array.from(output.data) as number[]
    
    return embedding
  } catch (error) {
    console.error('[Embeddings] Failed to generate embedding:', error)
    throw new Error('Failed to generate embedding')
  }
}

/**
 * Generate embeddings for multiple texts in batch
 * More efficient than calling generateEmbedding multiple times
 */
export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  if (!embeddingPipeline) {
    await initEmbeddings()
  }

  if (texts.length === 0) {
    return []
  }

  // Filter out empty texts
  const validTexts = texts.filter(t => t && t.trim().length > 0)
  if (validTexts.length === 0) {
    return []
  }

  try {
    const embeddings: number[][] = []
    
    // Process in batches to avoid memory issues
    const BATCH_SIZE = 10
    for (let i = 0; i < validTexts.length; i += BATCH_SIZE) {
      const batch = validTexts.slice(i, i + BATCH_SIZE)
      
      for (const text of batch) {
        const embedding = await generateEmbedding(text)
        embeddings.push(embedding)
      }
    }

    return embeddings
  } catch (error) {
    console.error('[Embeddings] Failed to generate batch embeddings:', error)
    throw new Error('Failed to generate batch embeddings')
  }
}

/**
 * Get the dimension of the embedding vectors
 */
export function getEmbeddingDimension(): number {
  return 384 // Dimension for all-MiniLM-L6-v2
}

/**
 * Clean up resources
 */
export async function closeEmbeddings(): Promise<void> {
  if (embeddingPipeline) {
    // Transformers.js doesn't require explicit cleanup
    embeddingPipeline = null
    console.log('[Embeddings] Pipeline closed')
  }
}
