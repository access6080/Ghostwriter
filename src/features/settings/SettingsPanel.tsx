import { useState } from 'react'
import { X } from 'lucide-react'
import { AISettings } from './AISettings'

interface SettingsPanelProps {
  onClose: () => void
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<'ai' | 'general'>('ai')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[90vh] bg-obsidian-950/95 backdrop-blur-xl border border-obsidian-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-obsidian-800">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 text-obsidian-400 hover:text-white hover:bg-obsidian-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-4 border-b border-obsidian-800">
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === 'ai'
                ? 'bg-obsidian-900 text-gold-400 border-b-2 border-gold-400'
                : 'text-obsidian-400 hover:text-white hover:bg-obsidian-900/50'
            }`}
          >
            AI Providers
          </button>
          <button
            onClick={() => setActiveTab('general')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === 'general'
                ? 'bg-obsidian-900 text-gold-400 border-b-2 border-gold-400'
                : 'text-obsidian-400 hover:text-white hover:bg-obsidian-900/50'
            }`}
          >
            General
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
          {activeTab === 'ai' && <AISettings />}
          {activeTab === 'general' && (
            <div className="p-6">
              <p className="text-obsidian-400 text-sm">General settings coming soon...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
