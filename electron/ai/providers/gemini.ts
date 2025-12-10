import { GoogleGenerativeAI } from '@google/generative-ai'
import {
  AIProvider,
  AICompletionOptions,
  AICompletionResult,
  AIStreamChunk,
  AIProviderConfig,
  AIMessage,
} from './base.js'

export class GeminiProvider extends AIProvider {
  private client: GoogleGenerativeAI

  constructor(config: AIProviderConfig) {
    super(config, 'Google Gemini')
    this.client = new GoogleGenerativeAI(config.apiKey)
  }

  private convertMessages(messages: AIMessage[]): {
    systemInstruction?: string
    contents: Array<{ role: string; parts: Array<{ text: string }> }>
  } {
    const systemMessage = messages.find((m) => m.role === 'system')
    const conversationMessages = messages.filter((m) => m.role !== 'system')

    return {
      systemInstruction: systemMessage?.content,
      contents: conversationMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    }
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const { systemInstruction, contents } = this.convertMessages(options.messages)
    const model = this.client.getGenerativeModel({
      model: options.model || this.config.model,
      systemInstruction,
    })

    const result = await model.generateContent({
      contents,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: options.maxTokens ?? 2000,
        topP: options.topP ?? 1.0,
      },
    })

    const response = result.response
    const text = response.text()
    
    // Estimate token counts (Gemini doesn't always provide them)
    const promptTokens = this.countTokens(
      options.messages.map((m) => m.content).join(' ')
    )
    const completionTokens = this.countTokens(text)

    return {
      content: text,
      usage: {
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens,
        estimatedCost: this.estimateCost(promptTokens, completionTokens),
      },
      model: options.model || this.config.model,
      finishReason: response.candidates?.[0]?.finishReason === 'STOP' ? 'stop' : null,
    }
  }

  async stream(
    options: AICompletionOptions,
    onChunk: (chunk: AIStreamChunk) => void
  ): Promise<void> {
    const { systemInstruction, contents } = this.convertMessages(options.messages)
    const model = this.client.getGenerativeModel({
      model: options.model || this.config.model,
      systemInstruction,
    })

    const result = await model.generateContentStream({
      contents,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: options.maxTokens ?? 2000,
        topP: options.topP ?? 1.0,
      },
    })

    for await (const chunk of result.stream) {
      const text = chunk.text()
      if (text) {
        onChunk({
          content: text,
          done: false,
          finishReason: null,
        })
      }
    }

    onChunk({
      content: '',
      done: true,
      finishReason: 'stop',
    })
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const model = this.client.getGenerativeModel({ model: this.config.model })
      await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: 'Hi' }] }],
        generationConfig: { maxOutputTokens: 10 },
      })
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to connect to Google Gemini',
      }
    }
  }

  async getAvailableModels(): Promise<string[]> {
    // Gemini API doesn't expose models endpoint, return known models
    return [
      'gemini-1.5-pro-latest',
      'gemini-1.5-pro',
      'gemini-1.5-flash-latest',
      'gemini-1.5-flash',
      'gemini-pro',
    ]
  }

  estimateCost(promptTokens: number, completionTokens: number): number {
    const model = this.config.model

    let promptCost = 0
    let completionCost = 0

    // Pricing as of Dec 2024 (per 1M tokens)
    if (model.includes('1.5-pro')) {
      promptCost = 1.25 / 1_000_000
      completionCost = 5.0 / 1_000_000
    } else if (model.includes('1.5-flash')) {
      promptCost = 0.075 / 1_000_000
      completionCost = 0.3 / 1_000_000
    } else if (model.includes('pro')) {
      promptCost = 0.5 / 1_000_000
      completionCost = 1.5 / 1_000_000
    }

    return promptTokens * promptCost + completionTokens * completionCost
  }
}
