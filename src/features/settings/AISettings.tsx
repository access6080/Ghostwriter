import { useState, useEffect } from 'react'
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2, BarChart3, Bot, Cpu, Sparkles, Settings2 } from 'lucide-react'

export type ProviderName = 'openai' | 'anthropic' | 'gemini'
export type AISettingsView = 'overview' | ProviderName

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

export const providerInfo: Record<ProviderName, { name: string; description: string; defaultModel: string; websiteUrl: string; icon: any }> = {
  openai: {
    name: 'OpenAI',
    description: 'GPT-4 and GPT-3.5 models',
    defaultModel: 'gpt-4-turbo',
    websiteUrl: 'https://platform.openai.com/api-keys',
    icon: Bot
  },
  anthropic: {
    name: 'Anthropic',
    description: 'Claude 3.5 Sonnet and Claude 3 models',
    defaultModel: 'claude-3-5-sonnet-20241022',
    websiteUrl: 'https://console.anthropic.com/settings/keys',
    icon: Cpu
  },
  gemini: {
    name: 'Google Gemini',
    description: 'Gemini 1.5 Pro and Flash models',
    defaultModel: 'gemini-1.5-pro-latest',
    websiteUrl: 'https://aistudio.google.com/app/apikey',
    icon: Sparkles
  },
}

interface AISettingsProps {
  view: AISettingsView
}

export function AISettings({ view }: AISettingsProps) {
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
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
      </div>
    )
  }

  const renderOverview = () => (
    <div className="space-y-6 max-w-3xl">
      {/* Usage Statistics */}
      <div className="glass-panel p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-gold-400" />
            <h3 className="text-xl font-semibold text-white">Usage Statistics</h3>
          </div>
          <button
            onClick={handleResetUsage}
            className="px-4 py-2 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded-lg transition-colors border border-transparent hover:border-gold-500/20"
          >
            Reset Stats
          </button>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-obsidian-900/50 border border-obsidian-700/50">
            <p className="text-sm font-medium text-obsidian-400 mb-2">Total Tokens</p>
            <p className="text-3xl font-bold text-white tracking-tight">{settings.usage.totalTokens.toLocaleString()}</p>
          </div>
          <div className="p-6 rounded-xl bg-obsidian-900/50 border border-obsidian-700/50">
            <p className="text-sm font-medium text-obsidian-400 mb-2">Estimated Cost</p>
            <p className="text-3xl font-bold text-gold-400 tracking-tight">
              ${settings.usage.totalCost.toFixed(4)}
            </p>
          </div>
          <div className="p-6 rounded-xl bg-obsidian-900/50 border border-obsidian-700/50">
            <p className="text-sm font-medium text-obsidian-400 mb-2">Last Reset</p>
            <p className="text-base font-medium text-obsidian-300 mt-1">
              {new Date(settings.usage.lastReset).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Active Provider Selection */}
      <div className="glass-panel p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Settings2 className="w-6 h-6 text-gold-400" />
          <h3 className="text-xl font-semibold text-white">Active Provider</h3>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {(Object.keys(providerInfo) as ProviderName[]).map((provider) => {
            const Icon = providerInfo[provider].icon
            const isActive = settings.activeProvider === provider
            return (
              <button
                key={provider}
                onClick={() => handleSetActiveProvider(provider)}
                className={`flex items-center gap-6 p-5 rounded-xl border-2 transition-all text-left group ${isActive
                    ? 'border-gold-500/50 bg-gold-500/5 text-white shadow-lg shadow-gold-900/10'
                    : 'border-obsidian-700/50 bg-obsidian-900/30 text-obsidian-300 hover:border-obsidian-600 hover:bg-obsidian-800/50'
                  }`}
              >
                <div className={`p-3 rounded-xl transition-colors ${isActive ? 'bg-gold-500/20 text-gold-400' : 'bg-obsidian-800 text-obsidian-400 group-hover:text-obsidian-200'
                  }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-lg">{providerInfo[provider].name}</p>
                  <p className="text-sm mt-1 opacity-75">{providerInfo[provider].description}</p>
                </div>
                {isActive && (
                  <CheckCircle2 className="w-6 h-6 text-gold-400 ml-auto" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  const renderProviderSettings = (provider: ProviderName) => {
    const info = providerInfo[provider]
    return (
      <div className="glass-panel p-8 space-y-8 max-w-3xl">
        <div className="flex items-center justify-between border-b border-obsidian-700/50 pb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gold-500/10 text-gold-400">
              <info.icon className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white">{info.name}</h3>
              <p className="text-base text-obsidian-400 mt-1">{info.description}</p>
            </div>
          </div>
          <a
            href={info.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-sm font-medium text-gold-400 hover:text-gold-300 bg-gold-500/10 hover:bg-gold-500/20 rounded-lg transition-colors"
          >
            Get API Key →
          </a>
        </div>

        {/* API Key Input */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-obsidian-300 uppercase tracking-wide">API Key</label>
          <div className="relative">
            <input
              type={showApiKeys[provider] ? 'text' : 'password'}
              value={settings.providers[provider].apiKey}
              onChange={(e) => handleApiKeyChange(provider, e.target.value)}
              placeholder={`Enter your ${info.name} API Key`}
              className="w-full pl-5 pr-14 py-3 bg-obsidian-950/50 border border-obsidian-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500/50 transition-all font-mono text-sm"
            />
            <button
              onClick={() => setShowApiKeys({ ...showApiKeys, [provider]: !showApiKeys[provider] })}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-obsidian-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            >
              {showApiKeys[provider] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Model Input */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-obsidian-300 uppercase tracking-wide">Model ID</label>
          <input
            type="text"
            value={settings.providers[provider].model}
            onChange={(e) => handleModelChange(provider, e.target.value)}
            placeholder={info.defaultModel}
            className="w-full px-5 py-3 bg-obsidian-950/50 border border-obsidian-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500/50 transition-all font-mono text-sm"
          />
          <p className="text-sm text-obsidian-500 flex items-center gap-2">
            Default: <span className="font-mono text-obsidian-400 bg-white/5 px-2 py-0.5 rounded text-xs">{info.defaultModel}</span>
          </p>
        </div>

        {/* Test Connection */}
        <div className="pt-6 border-t border-obsidian-700/50 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-obsidian-400 max-w-sm">
              Click the button to verify your API key works correctly with the selected model.
            </div>
            <button
              onClick={() => handleTestConnection(provider)}
              disabled={!settings.providers[provider].apiKey || testingProvider === provider}
              className="px-6 py-2.5 bg-gold-500 text-black font-semibold rounded-lg hover:bg-gold-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-gold-500/20"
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
          </div>

          {testResults[provider] && (
            <div className={`p-4 rounded-xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${testResults[provider]!.success
                ? 'bg-green-500/10 border-green-500/20 text-green-400'
                : 'bg-red-500/10 border-red-500/20 text-red-500'
              }`}>
              {testResults[provider]!.success ? (
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-medium">
                  {testResults[provider]!.success ? 'Connection Successful' : 'Connection Failed'}
                </p>
                {testResults[provider]!.error && (
                  <p className="text-sm mt-1 opacity-90">{testResults[provider]!.error}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Render logic simplified: no internal sidebar
  return (
    <div className="h-full w-full">
      {view === 'overview' ? renderOverview() : renderProviderSettings(view)}
    </div>
  )
}
