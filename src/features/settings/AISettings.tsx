import { useState, useEffect } from 'react'
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2, BarChart3, Cpu, Sparkles, Bot, Settings2 } from 'lucide-react'

type ProviderName = 'openai' | 'anthropic' | 'gemini'
type TabId = 'overview' | ProviderName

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

export function AISettings() {
  const [settings, setSettings] = useState<AISettingsData | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('overview')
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

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Usage Statistics */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-gold-400" />
            <h3 className="text-lg font-semibold text-white">Usage Statistics</h3>
          </div>
          <button
            onClick={handleResetUsage}
            className="px-3 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors"
          >
            Reset
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-obsidian-900/50 border border-obsidian-700">
            <p className="text-xs text-obsidian-400 mb-1">Total Tokens</p>
            <p className="text-2xl font-bold text-white">{settings.usage.totalTokens.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-lg bg-obsidian-900/50 border border-obsidian-700">
            <p className="text-xs text-obsidian-400 mb-1">Estimated Cost</p>
            <p className="text-2xl font-bold text-gold-400">
              ${settings.usage.totalCost.toFixed(4)}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-obsidian-900/50 border border-obsidian-700">
            <p className="text-xs text-obsidian-400 mb-1">Last Reset</p>
            <p className="text-sm text-obsidian-300 mt-1">
              {new Date(settings.usage.lastReset).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Active Provider Selection */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-gold-400" />
          <h3 className="text-lg font-semibold text-white">Active Provider</h3>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {(Object.keys(providerInfo) as ProviderName[]).map((provider) => {
            const Icon = providerInfo[provider].icon
            return (
              <button
                key={provider}
                onClick={() => handleSetActiveProvider(provider)}
                className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all text-left ${
                  settings.activeProvider === provider
                    ? 'border-gold-400 bg-gold-500/10 text-white'
                    : 'border-obsidian-700 bg-obsidian-900/50 text-obsidian-300 hover:border-obsidian-600'
                }`}
              >
                <div className={`p-2 rounded-lg ${settings.activeProvider === provider ? 'bg-gold-400/20' : 'bg-obsidian-800'}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold">{providerInfo[provider].name}</p>
                  <p className="text-xs mt-1 opacity-75">{providerInfo[provider].description}</p>
                </div>
                {settings.activeProvider === provider && (
                  <CheckCircle2 className="w-5 h-5 text-gold-400 ml-auto" />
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
      <div className="glass-panel p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-obsidian-700 pb-6">
          <div>
            <h3 className="text-xl font-semibold text-white">{info.name} Settings</h3>
            <p className="text-sm text-obsidian-400 mt-1">{info.description}</p>
          </div>
          <a
            href={info.websiteUrl}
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
              placeholder={`Enter your ${info.name} API Key`}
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
            placeholder={info.defaultModel}
            className="w-full px-4 py-2 bg-obsidian-900 border border-obsidian-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
          />
          <p className="text-xs text-obsidian-500">
            Default: <span className="font-mono text-obsidian-400">{info.defaultModel}</span>
          </p>
        </div>

        {/* Test Connection */}
        <div className="pt-4 border-t border-obsidian-700 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-obsidian-400">
              Verify your settings by testing the connection.
            </div>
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
          </div>

          {testResults[provider] && (
            <div className={`p-4 rounded-lg border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
              testResults[provider]!.success 
                ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {testResults[provider]!.success ? (
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <p className="font-medium">
                {testResults[provider]!.success ? 'Connection Successful' : 'Connection Failed'}
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full gap-6 p-6">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0 space-y-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            activeTab === 'overview'
              ? 'bg-gold-500/10 text-gold-400 border border-gold-500/20'
              : 'text-obsidian-300 hover:bg-obsidian-800/50 hover:text-white'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="font-medium">Overview</span>
        </button>

        <div className="pt-4 pb-2">
          <p className="px-4 text-xs font-semibold text-obsidian-500 uppercase tracking-wider">Providers</p>
        </div>

        {(Object.keys(providerInfo) as ProviderName[]).map((provider) => {
          const Icon = providerInfo[provider].icon
          return (
            <button
              key={provider}
              onClick={() => setActiveTab(provider)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === provider
                  ? 'bg-gold-500/10 text-gold-400 border border-gold-500/20'
                  : 'text-obsidian-300 hover:bg-obsidian-800/50 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{providerInfo[provider].name}</span>
              {settings.activeProvider === provider && (
                <div className="ml-auto w-2 h-2 rounded-full bg-gold-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
              )}
            </button>
          )
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 min-w-0">
        {activeTab === 'overview' ? renderOverview() : renderProviderSettings(activeTab)}
      </div>
    </div>
  )
}
