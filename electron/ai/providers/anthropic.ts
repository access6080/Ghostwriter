import Anthropic from '@anthropic-ai/sdk'
import {
  AIProvider,
  AICompletionOptions,
  AICompletionResult,
  AIStreamChunk,
  AIProviderConfig,
  AIMessage,
} from './base.js'

export class AnthropicProvider extends AIProvider {
  private client: Anthropic

  constructor(config: AIProviderConfig) {
    super(config, 'Anthropic')
    this.client = new Anthropic({
      apiKey: config.apiKey,
    })
  }

  private convertMessages(messages: AIMessage[]): {
    system?: string
    messages: Array<{ role: 'user' | 'assistant'; content: string }>
  } {
    const systemMessage = messages.find((m) => m.role === 'system')
    const conversationMessages = messages.filter((m) => m.role !== 'system')

    return {
      system: systemMessage?.content,
      messages: conversationMessages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    }
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const { system, messages } = this.convertMessages(options.messages)

    const response = await this.client.messages.create({
      model: options.model || this.config.model,
      max_tokens: options.maxTokens ?? 2000,
      temperature: options.temperature ?? 0.7,
      system,
      messages,
    })

    const content = response.content[0]
    const textContent = content.type === 'text' ? content.text : ''

    return {
      content: textContent,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
        estimatedCost: this.estimateCost(
          response.usage.input_tokens,
          response.usage.output_tokens
        ),
      },
      model: response.model,
      finishReason: response.stop_reason === 'end_turn' ? 'stop' : (response.stop_reason as any),
    }
  }

  async stream(
    options: AICompletionOptions,
    onChunk: (chunk: AIStreamChunk) => void
  ): Promise<void> {
    const { system, messages } = this.convertMessages(options.messages)

    const stream = await this.client.messages.stream({
      model: options.model || this.config.model,
      max_tokens: options.maxTokens ?? 2000,
      temperature: options.temperature ?? 0.7,
      system,
      messages,
    })

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        onChunk({
          content: chunk.delta.text,
          done: false,
          finishReason: null,
        })
      }

      if (chunk.type === 'message_stop') {
        onChunk({
          content: '',
          done: true,
          finishReason: 'stop',
        })
      }
    }
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      // Make a minimal request to test the connection
      await this.client.messages.create({
        model: this.config.model,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      })
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to connect to Anthropic',
      }
    }
  }

  async getAvailableModels(): Promise<string[]> {
    // Anthropic doesn't have a models endpoint, return known models
    return [
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
    ]
  }

  estimateCost(promptTokens: number, completionTokens: number): number {
    const model = this.config.model

    let promptCost = 0
    let completionCost = 0

    // Pricing as of Dec 2024 (per 1M tokens)
    if (model.includes('claude-3-5-sonnet')) {
      promptCost = 3.0 / 1_000_000
      completionCost = 15.0 / 1_000_000
    } else if (model.includes('claude-3-5-haiku')) {
      promptCost = 0.8 / 1_000_000
      completionCost = 4.0 / 1_000_000
    } else if (model.includes('claude-3-opus')) {
      promptCost = 15.0 / 1_000_000
      completionCost = 75.0 / 1_000_000
    } else if (model.includes('claude-3-sonnet')) {
      promptCost = 3.0 / 1_000_000
      completionCost = 15.0 / 1_000_000
    } else if (model.includes('claude-3-haiku')) {
      promptCost = 0.25 / 1_000_000
      completionCost = 1.25 / 1_000_000
    }

    return promptTokens * promptCost + completionTokens * completionCost
  }
}
