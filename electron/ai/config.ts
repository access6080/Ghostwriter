import Store from 'electron-store'
import { app } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { AIProvider } from './providers/base.js'
import { OpenAIProvider } from './providers/openai.js'
import { AnthropicProvider } from './providers/anthropic.js'
import { GeminiProvider } from './providers/gemini.js'

export type ProviderName = 'openai' | 'anthropic' | 'gemini'

export interface AISettings {
  activeProvider: ProviderName
  providers: {
    openai: {
      apiKey: string
      model: string
      organization?: string
    }
    anthropic: {
      apiKey: string
      model: string
    }
    gemini: {
      apiKey: string
      model: string
    }
  }
  usage: {
    totalTokens: number
    totalCost: number
    lastReset: string
  }
}

const defaultSettings: AISettings = {
  activeProvider: 'openai',
  providers: {
    openai: {
      apiKey: '',
      model: 'gpt-4-turbo',
      organization: '',
    },
    anthropic: {
      apiKey: '',
      model: 'claude-3-5-sonnet-20241022',
    },
    gemini: {
      apiKey: '',
      model: 'gemini-1.5-pro-latest',
    },
  },
  usage: {
    totalTokens: 0,
    totalCost: 0,
    lastReset: new Date().toISOString(),
  },
}

export class AIConfig {
  private store: Store<AISettings>
  private providers: Map<ProviderName, AIProvider> = new Map()

  constructor() {
    try {
      // Try to initialize the store
      this.store = new Store<AISettings>({
        name: 'ai-settings',
        defaults: defaultSettings,
        // Note: Encryption disabled for development. Enable for production with proper key management.
        // encryptionKey: 'ghostwriter-ai-encryption-key-v1',
      })
    } catch (error) {
      // If the store is corrupted, delete it and recreate
      console.error('Failed to load AI settings, resetting:', error)
      const configPath = path.join(app.getPath('userData'), 'ai-settings.json')
      try {
        if (fs.existsSync(configPath)) {
          fs.unlinkSync(configPath)
        }
      } catch (deleteError) {
        console.error('Failed to delete corrupted settings:', deleteError)
      }
      // Recreate store with defaults
      this.store = new Store<AISettings>({
        name: 'ai-settings',
        defaults: defaultSettings,
      })
    }
  }

  /**
   * Get all AI settings
   */
  getSettings(): AISettings {
    return this.store.store
  }

  /**
   * Update AI settings
   */
  updateSettings(settings: Partial<AISettings>): void {
    this.store.store = { ...this.store.store, ...settings }
    // Clear cached providers when settings change
    this.providers.clear()
  }

  /**
   * Set API key for a provider
   */
  setApiKey(provider: ProviderName, apiKey: string): void {
    const settings = this.getSettings()
    settings.providers[provider].apiKey = apiKey
    this.updateSettings(settings)
  }

  /**
   * Set model for a provider
   */
  setModel(provider: ProviderName, model: string): void {
    const settings = this.getSettings()
    settings.providers[provider].model = model
    this.updateSettings(settings)
  }

  /**
   * Set active provider
   */
  setActiveProvider(provider: ProviderName): void {
    this.updateSettings({ activeProvider: provider })
  }

  /**
   * Get the active provider instance
   */
  getActiveProvider(): AIProvider | null {
    const settings = this.getSettings()
    const providerName = settings.activeProvider
    
    // Check if provider is already cached
    if (this.providers.has(providerName)) {
      return this.providers.get(providerName)!
    }

    // Create new provider instance
    const providerConfig = settings.providers[providerName]
    
    if (!providerConfig.apiKey) {
      return null // API key not configured
    }

    let provider: AIProvider | null = null

    switch (providerName) {
      case 'openai': {
        const openaiConfig = settings.providers.openai
        provider = new OpenAIProvider({
          apiKey: openaiConfig.apiKey,
          model: openaiConfig.model,
          organization: openaiConfig.organization,
        })
        break
      }
      case 'anthropic':
        provider = new AnthropicProvider({
          apiKey: providerConfig.apiKey,
          model: providerConfig.model,
        })
        break
      case 'gemini':
        provider = new GeminiProvider({
          apiKey: providerConfig.apiKey,
          model: providerConfig.model,
        })
        break
    }

    if (provider) {
      this.providers.set(providerName, provider)
    }

    return provider
  }

  /**
   * Get a specific provider instance
   */
  getProvider(providerName: ProviderName): AIProvider | null {
    const settings = this.getSettings()
    const providerConfig = settings.providers[providerName]

    if (!providerConfig.apiKey) {
      return null
    }

    if (this.providers.has(providerName)) {
      return this.providers.get(providerName)!
    }

    let provider: AIProvider | null = null

    switch (providerName) {
      case 'openai': {
        const openaiConfig = settings.providers.openai
        provider = new OpenAIProvider({
          apiKey: openaiConfig.apiKey,
          model: openaiConfig.model,
          organization: openaiConfig.organization,
        })
        break
      }
      case 'anthropic':
        provider = new AnthropicProvider({
          apiKey: providerConfig.apiKey,
          model: providerConfig.model,
        })
        break
      case 'gemini':
        provider = new GeminiProvider({
          apiKey: providerConfig.apiKey,
          model: providerConfig.model,
        })
        break
    }

    if (provider) {
      this.providers.set(providerName, provider)
    }

    return provider
  }

  /**
   * Track usage statistics
   */
  trackUsage(tokens: number, cost: number): void {
    const settings = this.getSettings()
    settings.usage.totalTokens += tokens
    settings.usage.totalCost += cost
    this.updateSettings(settings)
  }

  /**
   * Reset usage statistics
   */
  resetUsage(): void {
    this.updateSettings({
      usage: {
        totalTokens: 0,
        totalCost: 0,
        lastReset: new Date().toISOString(),
      },
    })
  }

  /**
   * Clear all settings (for testing/reset)
   */
  clearSettings(): void {
    this.store.clear()
    this.providers.clear()
  }
}

// Singleton instance
let aiConfig: AIConfig | null = null

export function getAIConfig(): AIConfig {
  if (!aiConfig) {
    aiConfig = new AIConfig()
  }
  return aiConfig
}
