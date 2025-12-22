/**
 * Save Preset Dialog
 * Modal for naming and saving a composer's resolved prompt as a PromptPreset
 */

import { useState } from 'react'
import { Modal } from '../../../components/ui/Modal'
import { Sparkles, Save } from 'lucide-react'

interface SavePresetDialogProps {
  isOpen: boolean
  onClose: () => void
  onSave: (name: string, description: string) => void
  defaultName?: string
}

export function SavePresetDialog({ isOpen, onClose, onSave, defaultName }: SavePresetDialogProps) {
  const [name, setName] = useState(defaultName || `Prompt ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
  const [description, setDescription] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) return

    setIsSaving(true)
    try {
      await onSave(name.trim(), description.trim())
      onClose()
      // Reset form
      setName(defaultName || `Prompt ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
      setDescription('')
    } catch (error) {
      console.error('Failed to save preset:', error)
      alert('Failed to save preset: ' + (error as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSave()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save as Prompt Preset" width="md">
      <div className="p-6 space-y-4">
        <div className="flex items-start gap-3 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
          <Sparkles className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-zinc-300">
            <p className="font-medium text-zinc-100 mb-1">Save Resolved Prompt</p>
            <p className="text-zinc-400">
              This will save the fully resolved prompt (with all @functions expanded) as a reusable preset 
              that you can use for AI generation.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Preset Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., Action Scene Template, Character Introduction"
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Description <span className="text-zinc-500 text-xs">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What is this preset for? When should it be used?"
              rows={3}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-white rounded-md text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Preset'}
          </button>
        </div>

        <div className="text-xs text-zinc-600 pt-2 border-t border-zinc-800/50">
          <p>💡 <strong>Tip:</strong> Press <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded text-zinc-400">⌘/Ctrl + Enter</kbd> to save</p>
        </div>
      </div>
    </Modal>
  )
}
