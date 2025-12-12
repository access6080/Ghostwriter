/**
 * AI Generation Workflow
 * 
 * Performance Critical Design:
 * 1. All heavy operations run in main process (not renderer)
 * 2. Streaming chunks sent via IPC to prevent large payloads
 * 3. Cancellable operations with proper cleanup
 * 4. Rate limiting to prevent API hammering
 * 5. Non-blocking async operations
 */

import type { AIProvider } from './providers/base.js'
import type { GhostFile, ManuscriptNode } from '../project/types.js'
import type { SceneContext } from './context-builder.js'
import { buildSceneContext, formatContextAsPrompt } from './context-builder.js'
import { resolveSceneConfig } from './resolver.js'
import { findNodeById } from '../project/types.js'
import type { VectorSearchResult } from '../vector-db/index.js'
import { BrowserWindow } from 'electron'

export interface GenerationOptions {
  sceneId: string
  beat?: string
  userPrompt?: string
  temperature?: number
  maxTokens?: number
  includeHistory?: boolean
  
  // Performance: Cancel signal
  signal?: AbortSignal
}

export interface GenerationProgress {
  status: 'building-context' | 'searching-lore' | 'generating' | 'complete' | 'error' | 'cancelled'
  message?: string
  chunk?: string
  totalTokens?: number
  error?: string
}

export interface GenerationResult {
  success: boolean
  prose?: string
  totalTokens?: number
  cost?: number
  error?: string
}

/**
 * Compile prompt template with variables
 * Replaces template variables with actual scene data
 */
function compilePromptTemplate(
  template: string,
  context: SceneContext,
  options: GenerationOptions
): string {
  let compiled = template

  // Build context block
  const contextBlock = formatContextAsPrompt(context)

  // Replace variables
  compiled = compiled.replace(/\{\{CONTEXT_BLOCK\}\}/g, contextBlock)
  compiled = compiled.replace(/\{\{USER_BEAT\}\}/g, context.beat || '')
  compiled = compiled.replace(/\{\{SCENE_NAME\}\}/g, context.sceneName)
  compiled = compiled.replace(/\{\{SCENE_ORDER\}\}/g, context.sceneOrder.toString())
  compiled = compiled.replace(/\{\{BOOK_NAME\}\}/g, context.bookName || '')
  compiled = compiled.replace(/\{\{ACT_NAME\}\}/g, context.actName || '')
  compiled = compiled.replace(/\{\{CHAPTER_NAME\}\}/g, context.chapterName || '')
  compiled = compiled.replace(/\{\{USER_NOTES\}\}/g, options.userPrompt || '')

  return compiled
}

/**
 * Main AI generation workflow
 * Designed to be called from IPC handler in main process
 */
export class AIGenerationWorkflow {
  private provider: AIProvider
  private vectorSearch?: (query: string, limit: number) => Promise<VectorSearchResult[]>
  private abortController?: AbortController
  
  constructor(
    provider: AIProvider,
    vectorSearch?: (query: string, limit: number) => Promise<VectorSearchResult[]>
  ) {
    this.provider = provider
    this.vectorSearch = vectorSearch
  }
  
  /**
   * Generate prose for a scene with streaming updates
   * 
   * Performance Notes:
   * - Runs entirely in main process
   * - Sends small chunks via IPC (not large blobs)
   * - Can be cancelled mid-generation
   * - No synchronous operations
   */
  async generateProse(
    project: GhostFile,
    options: GenerationOptions,
    window: BrowserWindow
  ): Promise<GenerationResult> {
    // Setup cancellation
    this.abortController = new AbortController()
    if (options.signal) {
      options.signal.addEventListener('abort', () => {
        this.abortController?.abort()
      })
    }
    
    try {
      // Step 0: Resolve scene configuration
      const sceneNode = findNodeById(project.manuscript, options.sceneId)
      if (!sceneNode || sceneNode.type !== 'scene') {
        throw new Error('Scene not found')
      }
      
      const resolvedConfig = resolveSceneConfig(sceneNode as ManuscriptNode, project)
      const { contextConfig, promptConfig } = resolvedConfig
      
      // Step 1: Search for relevant lore (only if context package includes lore)
      window.webContents.send('ai:generation-progress', {
        status: 'searching-lore',
        message: 'Searching for relevant lore...',
      } as GenerationProgress)
      
      let relevantLore: Array<{ entity: any; relevance: number }> = []
      
      if (contextConfig.includeLore && this.vectorSearch && options.beat) {
        try {
          // Non-blocking lore search
          const searchResults = await Promise.race([
            this.vectorSearch(options.beat, 5),
            new Promise<VectorSearchResult[]>((_, reject) =>
              setTimeout(() => reject(new Error('Search timeout')), 5000)
            ),
          ])
          
          relevantLore = searchResults.map((result) => ({
            entity: result.entry,
            relevance: result.score,
          }))
        } catch (error) {
          console.warn('Lore search failed or timed out:', error)
          // Continue without lore - don't fail the whole generation
        }
      }
      
      // Check cancellation
      if (this.abortController.signal.aborted) {
        return this.handleCancellation()
      }
      
      // Step 2: Build context
      window.webContents.send('ai:generation-progress', {
        status: 'building-context',
        message: 'Building scene context...',
      } as GenerationProgress)
      
      const context = await buildSceneContext(
        project,
        {
          sceneId: options.sceneId,
          beat: options.beat,
          includeFullHistory: options.includeHistory,
        },
        contextConfig, // Pass the resolved context package
        relevantLore
      )
      
      if (!context) {
        throw new Error('Failed to build scene context')
      }
      
      // Check cancellation
      if (this.abortController.signal.aborted) {
        return this.handleCancellation()
      }
      
      // Step 3: Generate prompt using template from PromptPreset
      const systemPrompt = compilePromptTemplate(promptConfig.systemTemplate, context, options)
      const userPrompt = options.userPrompt || '' // User prompt is optional with new system
      
      // Step 4: Stream generation
      window.webContents.send('ai:generation-progress', {
        status: 'generating',
        message: 'Generating prose...',
      } as GenerationProgress)
      
      let fullProse = ''
      let totalTokens = 0
      
      // Performance: Use streaming to send small chunks
      // This prevents large IPC payloads and keeps UI responsive
      const stream = await this.provider.streamComplete({
        systemPrompt,
        userPrompt,
        temperature: options.temperature ?? promptConfig.temperature, // Use preset temperature as default
        maxTokens: options.maxTokens ?? 2000,
      })
      
      for await (const chunk of stream) {
        // Check cancellation on each chunk
        if (this.abortController.signal.aborted) {
          return this.handleCancellation()
        }
        
        fullProse += chunk.content
        totalTokens = chunk.usage?.totalTokens || totalTokens
        
        // Send chunk to renderer (small payload)
        window.webContents.send('ai:generation-progress', {
          status: 'generating',
          chunk: chunk.content,
          totalTokens,
        } as GenerationProgress)
        
        // Yield to event loop every few chunks (prevent blocking)
        if (fullProse.length % 500 === 0) {
          await new Promise((resolve) => setImmediate(resolve))
        }
      }
      
      // Calculate cost
      const cost = this.provider.calculateCost(totalTokens)
      
      // Step 5: Complete
      window.webContents.send('ai:generation-progress', {
        status: 'complete',
        message: 'Generation complete',
        totalTokens,
      } as GenerationProgress)
      
      return {
        success: true,
        prose: fullProse,
        totalTokens,
        cost,
      }
    } catch (error: any) {
      console.error('Generation error:', error)
      
      window.webContents.send('ai:generation-progress', {
        status: 'error',
        error: error.message || 'Unknown error',
      } as GenerationProgress)
      
      return {
        success: false,
        error: error.message || 'Unknown error',
      }
    } finally {
      this.abortController = undefined
    }
  }
  
  /**
   * Cancel ongoing generation
   */
  cancel(): void {
    this.abortController?.abort()
  }
  
  private handleCancellation(): GenerationResult {
    return {
      success: false,
      error: 'Generation cancelled by user',
    }
  }
}

/**
 * Analyze generated prose for state changes
 * This runs as a separate optional step to avoid blocking generation
 */
export async function analyzeStateChanges(
  prose: string,
  provider: AIProvider,
  context: SceneContext
): Promise<{ entityId: string; suggestedState: Record<string, any> }[]> {
  const analysisPrompt = `
Analyze this prose and identify any state changes for entities:

Prose:
${prose}

Current Entity States:
${JSON.stringify(context.entityStates, null, 2)}

List any state changes that occurred in the prose. Return ONLY valid JSON array:
[
  { "entityId": "character-123", "suggestedState": { "health": "injured" } }
]

If no state changes, return empty array: []
`
  
  try {
    const response = await provider.complete({
      systemPrompt: 'You are a state tracking assistant. Return only valid JSON.',
      userPrompt: analysisPrompt,
      temperature: 0.3,
      maxTokens: 500,
    })
    
    const json = JSON.parse(response.content)
    return Array.isArray(json) ? json : []
  } catch (error) {
    console.error('State analysis failed:', error)
    return []
  }
}
