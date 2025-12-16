/**
 * Codex Entry Editor
 * Edit all fields of a codex entry in an editor-style interface
 */

import React, { useState, useEffect } from 'react'
import { BookOpen, Save, User, MapPin, Package, Sparkles } from 'lucide-react'

interface CodexEntryEditorProps {
  entry: any
  onSave: (updatedEntry: any) => void
}

export function CodexEntryEditor({ entry, onSave }: CodexEntryEditorProps) {
  const [name, setName] = useState(entry.name || '')
  const [description, setDescription] = useState(entry.description || '')
  const [aliases, setAliases] = useState((entry.aliases || []).join(', '))
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    setName(entry.name || '')
    setDescription(entry.description || '')
    setAliases((entry.aliases || []).join(', '))
    setHasChanges(false)
  }, [entry])

  const handleSave = () => {
    const updatedEntry = {
      ...entry,
      name,
      description,
      aliases: aliases.split(',').map(a => a.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
    }
    onSave(updatedEntry)
    setHasChanges(false)
  }

  const handleChange = () => {
    setHasChanges(true)
  }

  const getTypeIcon = () => {
    switch (entry.type) {
      case 'character':
        return <User className="w-5 h-5 text-purple-400" />
      case 'location':
        return <MapPin className="w-5 h-5 text-green-400" />
      case 'item':
        return <Package className="w-5 h-5 text-yellow-400" />
      case 'lore':
        return <BookOpen className="w-5 h-5 text-blue-400" />
      default:
        return <Sparkles className="w-5 h-5 text-zinc-400" />
    }
  }

  const getTypeColor = () => {
    switch (entry.type) {
      case 'character': return 'text-purple-400'
      case 'location': return 'text-green-400'
      case 'item': return 'text-yellow-400'
      case 'lore': return 'text-blue-400'
      default: return 'text-zinc-400'
    }
  }

  return (
    <div className="h-full flex flex-col bg-zinc-900">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getTypeIcon()}
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">Codex Entry</h2>
            <p className={`text-sm capitalize ${getTypeColor()}`}>{entry.type}</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={!hasChanges}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            hasChanges
              ? 'bg-purple-500 hover:bg-purple-600 text-white'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <Save className="w-4 h-4" />
          {hasChanges ? 'Save Changes' : 'Saved'}
        </button>
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Name Field */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              handleChange()
            }}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Enter name..."
          />
        </div>

        {/* Aliases Field */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Aliases
            <span className="text-xs text-zinc-500 ml-2">(comma-separated)</span>
          </label>
          <input
            type="text"
            value={aliases}
            onChange={(e) => {
              setAliases(e.target.value)
              handleChange()
            }}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="e.g., The Dark Lord, Shadow King"
          />
        </div>

        {/* Description Field */}
        <div className="flex-1 flex flex-col">
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              handleChange()
            }}
            className="flex-1 min-h-[300px] px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none font-mono text-sm leading-relaxed"
            placeholder="Enter detailed description..."
          />
        </div>

        {/* Metadata */}
        <div className="pt-4 border-t border-zinc-800">
          <div className="text-xs text-zinc-600 space-y-1">
            <div>ID: {entry.id}</div>
            <div>Created: {new Date(entry.createdAt).toLocaleDateString()}</div>
            <div>Updated: {new Date(entry.updatedAt).toLocaleDateString()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
