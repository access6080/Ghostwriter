import { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { AISettings, providerInfo, type ProviderName } from './AISettings'
import { Monitor, BarChart3, Settings } from 'lucide-react'

interface SettingsPanelProps {
  onClose: () => void
  isOpen?: boolean
}

type Category = 'general' | 'ai'
type View = 'overview' | ProviderName

export function SettingsPanel({ onClose, isOpen = true }: SettingsPanelProps) {
  const [activeCategory, setActiveCategory] = useState<Category>('ai')
  const [activeView, setActiveView] = useState<View>('overview')

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Settings"
      width="xl"
      className="h-[800px] max-h-[90vh] p-0 overflow-hidden flex flex-col"
    >
      <div className="flex flex-1 h-full overflow-hidden">
        {/* Master Sidebar */}
        <div className="w-64 bg-black/20 border-r border-white/5 flex flex-col flex-shrink-0 p-4 space-y-6 overflow-y-auto custom-scrollbar">

          {/* General Section */}
          <div className="space-y-1">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">General</h3>
            <button
              onClick={() => {
                setActiveCategory('general')
                setActiveView('overview')
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeCategory === 'general'
                ? 'bg-gold-500/10 text-gold-400'
                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
            >
              <Monitor className="w-4 h-4" />
              General
            </button>
          </div>

          {/* AI Section */}
          <div className="space-y-1">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">AI Providers</h3>

            <button
              onClick={() => {
                setActiveCategory('ai')
                setActiveView('overview')
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeCategory === 'ai' && activeView === 'overview'
                ? 'bg-gold-500/10 text-gold-400'
                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
            >
              <BarChart3 className="w-4 h-4" />
              Overview
            </button>

            {/* Provider List */}
            {(Object.keys(providerInfo) as ProviderName[]).map(provider => {
              const Icon = providerInfo[provider].icon
              return (
                <button
                  key={provider}
                  onClick={() => {
                    setActiveCategory('ai')
                    setActiveView(provider)
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ml-2 border-l border-white/5 hover:border-white/10 ${activeCategory === 'ai' && activeView === provider
                    ? 'text-gold-400 border-gold-500/50'
                    : 'text-gray-400 hover:text-gray-200'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {providerInfo[provider].name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-zinc-950/30 p-8">
          {activeCategory === 'ai' && (
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
              <AISettings view={activeView} />
            </div>
          )}

          {activeCategory === 'general' && (
            <div className="max-w-2xl mx-auto text-center py-20 animate-in fade-in zoom-in-95 duration-300">
              <div className="inline-flex p-4 rounded-full bg-white/5 mb-4">
                <Settings className="w-8 h-8 text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-200 mb-2">General Settings</h3>
              <p className="text-gray-500">Global preferences configurations coming soon.</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
