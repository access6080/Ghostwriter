/**
 * Base AI Provider Interface
 * 
 * Defines the contract that all AI providers must implement.
 */

export interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AICompletionOptions {
  model: string
  messages: AIMessage[]
  temperature?: number
  maxTokens?: number
  topP?: number
  stream?: boolean
}

export interface AIStreamChunk {
  content: string
  done: boolean
  finishReason?: 'stop' | 'length' | 'content_filter' | null
}

export interface AIUsageStats {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  estimatedCost: number // in USD
}

export interface AICompletionResult {
  content: string
  usage: AIUsageStats
  model: string
  finishReason: 'stop' | 'length' | 'content_filter' | null
}

export interface AIProviderConfig {
  apiKey: string
  model: string
  baseURL?: string
  organization?: string
}

export abstract class AIProvider {
  protected config: AIProviderConfig
  protected name: string

  constructor(config: AIProviderConfig, name: string) {
    this.config = config
    this.name = name
  }

  /**
   * Complete a prompt with the AI model
   */
  abstract complete(options: AICompletionOptions): Promise<AICompletionResult>

  /**
   * Stream completion tokens as they're generated
   */
  abstract stream(
    options: AICompletionOptions,
    onChunk: (chunk: AIStreamChunk) => void
  ): Promise<void>

  /**
   * Test if the provider is properly configured and accessible
   */
  abstract testConnection(): Promise<{ success: boolean; error?: string }>

  /**
   * Get available models for this provider
   */
  abstract getAvailableModels(): Promise<string[]>

  /**
   * Calculate estimated cost for a completion
   */
  abstract estimateCost(promptTokens: number, completionTokens: number): number

  /**
   * Count tokens in a string (approximate)
   */
  protected countTokens(text: string): number {
    // Rough approximation: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4)
  }

  /**
   * Get provider name
   */
  getName(): string {
    return this.name
  }
}
