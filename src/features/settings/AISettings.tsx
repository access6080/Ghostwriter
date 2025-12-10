import { useState, useEffect } from 'react'
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

type ProviderName = 'openai' | 'anthropic' | 'gemini'

interface ProviderConfig {
  apiKey: string
  model: string
  organization?: string
}

interface AISettingsData {
  activeProvider: ProviderName
  providers: {
    openai: ProviderConfig & { organization?: string }
    anthropic: ProviderConfig
    gemini: ProviderConfig
  }
  usage: {
    totalTokens: number
    totalCost: number
    lastReset: string
  }
}

const providerInfo = {
  openai: {
    name: 'OpenAI',
    description: 'GPT-4 and GPT-3.5 models',
    defaultModel: 'gpt-4-turbo',
    websiteUrl: 'https://platform.openai.com/api-keys',
  },
  anthropic: {
    name: 'Anthropic',
    description: 'Claude 3.5 Sonnet and Claude 3 models',
    defaultModel: 'claude-3-5-sonnet-20241022',
    websiteUrl: 'https://console.anthropic.com/settings/keys',
  },
  gemini: {
    name: 'Google Gemini',
    description: 'Gemini 1.5 Pro and Flash models',
    defaultModel: 'gemini-1.5-pro-latest',
    websiteUrl: 'https://aistudio.google.com/app/apikey',
  },
}

export function AISettings() {
  const [settings, setSettings] = useState<AISettingsData | null>(null)
  const [showApiKeys, setShowApiKeys] = useState<Record<ProviderName, boolean>>({
    openai: false,
    anthropic: false,
    gemini: false,
  })
  const [testingProvider, setTestingProvider] = useState<ProviderName | null>(null)
  const [testResults, setTestResults] = useState<Record<ProviderName, { success: boolean; error?: string } | null>>({
    openai: null,
    anthropic: null,
    gemini: null,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const result = await (window.ghostwriter as any)?.ai.getSettings()
      if (result?.success) {
        setSettings(result.settings)
      }
    } catch (error) {
      console.error('Failed to load AI settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApiKeyChange = async (provider: ProviderName, apiKey: string) => {
    if (!settings) return
    
    const newSettings = {
      ...settings,
      providers: {
        ...settings.providers,
        [provider]: {
          ...settings.providers[provider],
          apiKey,
        },
      },
    }
    setSettings(newSettings)
    await (window.ghostwriter as any)?.ai.setApiKey(provider, apiKey)
    // Clear test result when API key changes
    setTestResults({ ...testResults, [provider]: null })
  }

  const handleModelChange = async (provider: ProviderName, model: string) => {
    if (!settings) return
    
    const newSettings = {
      ...settings,
      providers: {
        ...settings.providers,
        [provider]: {
          ...settings.providers[provider],
          model,
        },
      },
    }
    setSettings(newSettings)
    await (window.ghostwriter as any)?.ai.setModel(provider, model)
  }

  const handleTestConnection = async (provider: ProviderName) => {
    setTestingProvider(provider)
    try {
      const result = await (window.ghostwriter as any)?.ai.testConnection(provider)
      setTestResults({ ...testResults, [provider]: result })
    } catch (error) {
      setTestResults({
        ...testResults,
        [provider]: { success: false, error: 'Connection test failed' },
      })
    } finally {
      setTestingProvider(null)
    }
  }

  const handleSetActiveProvider = async (provider: ProviderName) => {
    if (!settings) return
    setSettings({ ...settings, activeProvider: provider })
    await (window.ghostwriter as any)?.ai.setActiveProvider(provider)
  }

  const handleResetUsage = async () => {
    await (window.ghostwriter as any)?.ai.resetUsage()
    loadSettings()
  }

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      {/* Usage Statistics */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Usage Statistics</h3>
          <button
            onClick={handleResetUsage}
            className="px-3 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors"
          >
            Reset
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-obsidian-400">Total Tokens</p>
            <p className="text-2xl font-bold text-white">{settings.usage.totalTokens.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-obsidian-400">Estimated Cost</p>
            <p className="text-2xl font-bold text-gold-400">
              ${settings.usage.totalCost.toFixed(4)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-obsidian-400">Last Reset</p>
            <p className="text-sm text-obsidian-300">
              {new Date(settings.usage.lastReset).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Active Provider */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Active Provider</h3>
        <div className="flex gap-3">
          {(Object.keys(providerInfo) as ProviderName[]).map((provider) => (
            <button
              key={provider}
              onClick={() => handleSetActiveProvider(provider)}
              className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                settings.activeProvider === provider
                  ? 'border-gold-400 bg-gold-500/10 text-white'
                  : 'border-obsidian-700 bg-obsidian-900/50 text-obsidian-300 hover:border-obsidian-600'
              }`}
            >
              <p className="font-semibold">{providerInfo[provider].name}</p>
              <p className="text-xs mt-1 opacity-75">{providerInfo[provider].description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Provider Configurations */}
      {(Object.keys(providerInfo) as ProviderName[]).map((provider) => (
        <div key={provider} className="glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{providerInfo[provider].name}</h3>
              <p className="text-sm text-obsidian-400">{providerInfo[provider].description}</p>
            </div>
            <a
              href={providerInfo[provider].websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gold-400 hover:text-gold-300 underline"
            >
              Get API Key →
            </a>
          </div>

          {/* API Key Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-obsidian-300">API Key</label>
            <div className="relative">
              <input
                type={showApiKeys[provider] ? 'text' : 'password'}
                value={settings.providers[provider].apiKey}
                onChange={(e) => handleApiKeyChange(provider, e.target.value)}
                placeholder="sk-..."
                className="w-full px-4 py-2 pr-20 bg-obsidian-900 border border-obsidian-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
              <button
                onClick={() => setShowApiKeys({ ...showApiKeys, [provider]: !showApiKeys[provider] })}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-obsidian-400 hover:text-white transition-colors"
              >
                {showApiKeys[provider] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Model Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-obsidian-300">Model</label>
            <input
              type="text"
              value={settings.providers[provider].model}
              onChange={(e) => handleModelChange(provider, e.target.value)}
              placeholder={providerInfo[provider].defaultModel}
              className="w-full px-4 py-2 bg-obsidian-900 border border-obsidian-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
            />
          </div>

          {/* Test Connection */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleTestConnection(provider)}
              disabled={!settings.providers[provider].apiKey || testingProvider === provider}
              className="px-4 py-2 bg-gold-500/20 text-gold-400 rounded-lg hover:bg-gold-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {testingProvider === provider ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Testing...
                </>
              ) : (
                'Test Connection'
              )}
            </button>
            {testResults[provider] && (
              <div className="flex items-center gap-2">
                {testResults[provider]!.success ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <span className="text-sm text-green-500">Connected</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="text-sm text-red-500">
                      {testResults[provider]!.error || 'Failed'}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
