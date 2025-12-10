import OpenAI from 'openai'
import {
  AIProvider,
  AICompletionOptions,
  AICompletionResult,
  AIStreamChunk,
  AIProviderConfig,
} from './base.js'

export class OpenAIProvider extends AIProvider {
  private client: OpenAI

  constructor(config: AIProviderConfig) {
    super(config, 'OpenAI')
    this.client = new OpenAI({
      apiKey: config.apiKey,
      organization: config.organization,
      baseURL: config.baseURL,
    })
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const response = await this.client.chat.completions.create({
      model: options.model || this.config.model,
      messages: options.messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 2000,
      top_p: options.topP ?? 1.0,
    })

    const choice = response.choices[0]
    const usage = response.usage!

    return {
      content: choice.message.content || '',
      usage: {
        promptTokens: usage.prompt_tokens,
        completionTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
        estimatedCost: this.estimateCost(usage.prompt_tokens, usage.completion_tokens),
      },
      model: response.model,
      finishReason: (choice.finish_reason as any) || 'stop',
    }
  }

  async stream(
    options: AICompletionOptions,
    onChunk: (chunk: AIStreamChunk) => void
  ): Promise<void> {
    const stream = await this.client.chat.completions.create({
      model: options.model || this.config.model,
      messages: options.messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 2000,
      top_p: options.topP ?? 1.0,
      stream: true,
    })

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta
      const finishReason = chunk.choices[0]?.finish_reason

      if (delta?.content) {
        onChunk({
          content: delta.content,
          done: false,
          finishReason: null,
        })
      }

      if (finishReason) {
        onChunk({
          content: '',
          done: true,
          finishReason: finishReason as any,
        })
      }
    }
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      await this.client.models.list()
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to connect to OpenAI',
      }
    }
  }

  async getAvailableModels(): Promise<string[]> {
    try {
      const response = await this.client.models.list()
      return response.data
        .filter((model) => model.id.includes('gpt'))
        .map((model) => model.id)
        .sort()
    } catch {
      // Fallback to known models if API call fails
      return ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo']
    }
  }

  estimateCost(promptTokens: number, completionTokens: number): number {
    const model = this.config.model
    let promptCost = 0
    let completionCost = 0

    // Pricing as of Dec 2024 (per 1M tokens)
    if (model.includes('gpt-4-turbo')) {
      promptCost = 10.0 / 1_000_000
      completionCost = 30.0 / 1_000_000
    } else if (model.includes('gpt-4')) {
      promptCost = 30.0 / 1_000_000
      completionCost = 60.0 / 1_000_000
    } else if (model.includes('gpt-3.5-turbo')) {
      promptCost = 0.5 / 1_000_000
      completionCost = 1.5 / 1_000_000
    }

    return promptTokens * promptCost + completionTokens * completionCost
  }
}
