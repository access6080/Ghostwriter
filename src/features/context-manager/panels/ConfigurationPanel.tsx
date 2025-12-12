/**
 * Configuration Panel - Manage Context Packages and Prompt Presets
 */

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Trash2,
  Copy,
  Save,
  X,
  Settings2,
  Sparkles,
  Info,
  Check,
} from 'lucide-react'

interface ContextPackage {
  id: string
  name: string
  description?: string
  includeLore: boolean
  includeState: boolean
  lookbackLimit: number
  retrievalInstruction: string
}

interface PromptPreset {
  id: string
  name: string
  description?: string
  systemTemplate: string
  temperature: number
  modelOverride?: string
}

interface Configuration {
  contextPackages: ContextPackage[]
  promptPresets: PromptPreset[]
  defaultContextRef: string
  defaultPromptRef: string
}

type EditMode = 'context' | 'prompt'
type EditItem = ContextPackage | PromptPreset | null

interface ConfigurationPanelProps {
  projectId: string | null
}

const TEMPLATE_VARIABLES = [
  { var: '{{CONTEXT_BLOCK}}', desc: 'Full context block (entities, lore, previous scenes)' },
  { var: '{{USER_BEAT}}', desc: 'Scene beat/summary from manuscript' },
  { var: '{{SCENE_NAME}}', desc: 'Current scene title' },
  { var: '{{SCENE_ORDER}}', desc: 'Scene number in manuscript' },
  { var: '{{BOOK_NAME}}', desc: 'Book/project title' },
  { var: '{{ACT_NAME}}', desc: 'Current act title' },
  { var: '{{CHAPTER_NAME}}', desc: 'Current chapter title' },
  { var: '{{USER_NOTES}}', desc: 'User prompt/notes' },
]

export default function ConfigurationPanel({ projectId }: ConfigurationPanelProps) {
  const [configuration, setConfiguration] = useState<Configuration | null>(null)
  const [editMode, setEditMode] = useState<EditMode>('context')
  const [selectedItem, setSelectedItem] = useState<EditItem>(null)
  const [editingItem, setEditingItem] = useState<EditItem>(null)
  const [showVariablesGuide, setShowVariablesGuide] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  useEffect(() => {
    if (projectId && contextManagerApi) {
      loadConfiguration()
    }
  }, [projectId])

  const loadConfiguration = async () => {
    if (!projectId || !contextManagerApi) return

    setIsLoading(true)
    setError(null)

    try {
      const result = await contextManagerApi.getConfiguration(projectId)
      if (result.success) {
        setConfiguration(result.configuration)
        // Select first item by default
        if (editMode === 'context' && result.configuration.contextPackages.length > 0) {
          setSelectedItem(result.configuration.contextPackages[0])
        } else if (editMode === 'prompt' && result.configuration.promptPresets.length > 0) {
          setSelectedItem(result.configuration.promptPresets[0])
        }
      } else {
        setError(result.error || 'Failed to load configuration')
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    if (editMode === 'context') {
      const newPackage: ContextPackage = {
        id: 'temp-' + Date.now(),
        name: 'New Context Package',
        description: '',
        includeLore: true,
        includeState: true,
        lookbackLimit: 1500,
        retrievalInstruction: 'Retrieve key character traits, current physical state, and immediate environmental details.',
      }
      setEditingItem(newPackage)
      setSelectedItem(newPackage)
    } else {
      const newPreset: PromptPreset = {
        id: 'temp-' + Date.now(),
        name: 'New Prompt Preset',
        description: '',
        systemTemplate: `You are a bestselling novelist.

CONTEXT:
{{CONTEXT_BLOCK}}

TASK:
Expand the following beat into a vivid scene. Show, don't tell.

BEAT:
{{USER_BEAT}}`,
        temperature: 0.7,
      }
      setEditingItem(newPreset)
      setSelectedItem(newPreset)
    }
  }

  const handleDuplicate = () => {
    if (!selectedItem) return

    const duplicated = {
      ...selectedItem,
      id: 'temp-' + Date.now(),
      name: selectedItem.name + ' (Copy)',
    }
    setEditingItem(duplicated)
    setSelectedItem(duplicated)
  }

  const handleDelete = async () => {
    if (!selectedItem || !projectId || !contextManagerApi) return
    if (selectedItem.id.startsWith('temp-')) {
      setSelectedItem(null)
      setEditingItem(null)
      return
    }

    if (!confirm(`Delete "${selectedItem.name}"?`)) return

    try {
      let result
      if (editMode === 'context') {
        result = await contextManagerApi.deleteContextPackage(projectId, selectedItem.id)
      } else {
        result = await contextManagerApi.deletePromptPreset(projectId, selectedItem.id)
      }

      if (result.success) {
        await loadConfiguration()
        setSelectedItem(null)
        setEditingItem(null)
      } else {
        alert(result.error || 'Failed to delete')
      }
    } catch (err) {
      alert(String(err))
    }
  }

  const handleSave = async () => {
    if (!editingItem || !projectId || !contextManagerApi) return

    setSaveStatus('saving')

    try {
      const isNew = editingItem.id.startsWith('temp-')
      let result

      if (editMode === 'context') {
        const pkg = editingItem as ContextPackage
        if (isNew) {
          const { id, ...data } = pkg
          result = await contextManagerApi.createContextPackage(projectId, data)
        } else {
          result = await contextManagerApi.updateContextPackage(projectId, pkg.id, pkg)
        }
      } else {
        const preset = editingItem as PromptPreset
        if (isNew) {
          const { id, ...data } = preset
          result = await contextManagerApi.createPromptPreset(projectId, data)
        } else {
          result = await contextManagerApi.updatePromptPreset(projectId, preset.id, preset)
        }
      }

      if (result.success) {
        setSaveStatus('saved')
        setTimeout(() => setSaveStatus('idle'), 2000)
        await loadConfiguration()
        setEditingItem(null)
        if (result.package) setSelectedItem(result.package)
        if (result.preset) setSelectedItem(result.preset)
      } else {
        alert(result.error || 'Failed to save')
        setSaveStatus('idle')
      }
    } catch (err) {
      alert(String(err))
      setSaveStatus('idle')
    }
  }

  const handleSetDefault = async (itemId: string) => {
    if (!projectId || !contextManagerApi) return

    try {
      const result = await contextManagerApi.setProjectDefaults(projectId, {
        defaultContextRef: editMode === 'context' ? itemId : undefined,
        defaultPromptRef: editMode === 'prompt' ? itemId : undefined,
      })

      if (result.success) {
        await loadConfiguration()
      } else {
        alert(result.error || 'Failed to set default')
      }
    } catch (err) {
      alert(String(err))
    }
  }

  const handleEdit = (item: EditItem) => {
    setSelectedItem(item)
    setEditingItem(item ? { ...item } : null)
  }

  const handleCancel = () => {
    setEditingItem(null)
    if (selectedItem?.id.startsWith('temp-')) {
      setSelectedItem(null)
    }
  }

  const isDefault = (itemId: string): boolean => {
    if (!configuration) return false
    if (editMode === 'context') {
      return configuration.defaultContextRef === itemId
    }
    return configuration.defaultPromptRef === itemId
  }

  if (!projectId) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <p>No project loaded</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full text-red-400">
        <p>{error}</p>
      </div>
    )
  }

  if (!configuration) return null

  const items = editMode === 'context' ? configuration.contextPackages : configuration.promptPresets

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold text-gray-100">AI Configuration</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditMode('context')
              setSelectedItem(configuration.contextPackages[0] || null)
              setEditingItem(null)
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              editMode === 'context'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Settings2 className="w-4 h-4 inline mr-2" />
            Context Packages
          </button>
          <button
            onClick={() => {
              setEditMode('prompt')
              setSelectedItem(configuration.promptPresets[0] || null)
              setEditingItem(null)
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              editMode === 'prompt'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Sparkles className="w-4 h-4 inline mr-2" />
            Prompt Presets
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Library (Left Column) */}
        <div className="w-1/3 border-r border-gray-800 flex flex-col">
          <div className="p-4 border-b border-gray-800">
            <button
              onClick={handleCreate}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create New
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {items.map((item) => (
              <motion.div
                key={item.id}
                onClick={() => handleEdit(item)}
                className={`p-4 border-b border-gray-800 cursor-pointer transition-colors ${
                  selectedItem?.id === item.id ? 'bg-gray-800' : 'hover:bg-gray-800/50'
                }`}
                whileHover={{ x: 4 }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-100">{item.name}</h3>
                      {isDefault(item.id) && (
                        <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded">
                          Default
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-sm text-gray-400 mt-1">{item.description}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Editor (Right Column) */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {editingItem ? (
            <>
              {/* Editor Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                <h3 className="text-lg font-medium text-gray-100">
                  {editingItem.id.startsWith('temp-') ? 'New ' : 'Edit '}
                  {editMode === 'context' ? 'Context Package' : 'Prompt Preset'}
                </h3>
                <div className="flex items-center gap-2">
                  {!editingItem.id.startsWith('temp-') && !isDefault(editingItem.id) && (
                    <button
                      onClick={() => handleSetDefault(editingItem.id)}
                      className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={handleDuplicate}
                    className="p-2 text-gray-400 hover:text-gray-200 transition-colors"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {!isDefault(editingItem.id) && (
                    <button
                      onClick={handleDelete}
                      className="p-2 text-red-400 hover:text-red-300 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Editor Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={editingItem.name}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, name: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
                    placeholder="Enter name"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editingItem.description || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, description: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
                    placeholder="Brief description (optional)"
                  />
                </div>

                {/* Context Package Specific Fields */}
                {editMode === 'context' && (
                  <>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(editingItem as ContextPackage).includeLore}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              includeLore: e.target.checked,
                            } as ContextPackage)
                          }
                          className="w-4 h-4 rounded bg-gray-800 border-gray-700"
                        />
                        <span className="text-sm text-gray-300">Include Lore</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(editingItem as ContextPackage).includeState}
                          onChange={(e) =>
                            setEditingItem({
                              ...editingItem,
                              includeState: e.target.checked,
                            } as ContextPackage)
                          }
                          className="w-4 h-4 rounded bg-gray-800 border-gray-700"
                        />
                        <span className="text-sm text-gray-300">Include State</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Lookback Limit (words)
                      </label>
                      <input
                        type="number"
                        value={(editingItem as ContextPackage).lookbackLimit}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            lookbackLimit: parseInt(e.target.value) || 0,
                          } as ContextPackage)
                        }
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
                        min="0"
                        step="100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Retrieval Instruction
                      </label>
                      <textarea
                        value={(editingItem as ContextPackage).retrievalInstruction}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            retrievalInstruction: e.target.value,
                          } as ContextPackage)
                        }
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500 font-mono text-sm"
                        rows={4}
                        placeholder="Instructions for AI to filter context..."
                      />
                    </div>
                  </>
                )}

                {/* Prompt Preset Specific Fields */}
                {editMode === 'prompt' && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-300">
                          System Template *
                        </label>
                        <button
                          onClick={() => setShowVariablesGuide(!showVariablesGuide)}
                          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                        >
                          <Info className="w-3 h-3" />
                          {showVariablesGuide ? 'Hide' : 'Show'} Variables
                        </button>
                      </div>

                      <AnimatePresence>
                        {showVariablesGuide && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="mb-3 p-3 bg-gray-800/50 border border-gray-700 rounded-lg overflow-hidden"
                          >
                            <p className="text-xs text-gray-400 mb-2">Available variables:</p>
                            <div className="space-y-1">
                              {TEMPLATE_VARIABLES.map((v) => (
                                <div key={v.var} className="flex gap-2 text-xs">
                                  <code className="text-blue-400 font-mono">{v.var}</code>
                                  <span className="text-gray-500">-</span>
                                  <span className="text-gray-400">{v.desc}</span>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <textarea
                        value={(editingItem as PromptPreset).systemTemplate}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            systemTemplate: e.target.value,
                          } as PromptPreset)
                        }
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500 font-mono text-sm"
                        rows={12}
                        placeholder="Enter system template with variables..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Temperature: {(editingItem as PromptPreset).temperature.toFixed(1)}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={(editingItem as PromptPreset).temperature}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            temperature: parseFloat(e.target.value),
                          } as PromptPreset)
                        }
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Precise (0.0)</span>
                        <span>Balanced (1.0)</span>
                        <span>Creative (2.0)</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Model Override (optional)
                      </label>
                      <input
                        type="text"
                        value={(editingItem as PromptPreset).modelOverride || ''}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            modelOverride: e.target.value || undefined,
                          } as PromptPreset)
                        }
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
                        placeholder="e.g., gpt-4, claude-3-sonnet (leave empty for default)"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Editor Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-800">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-400 hover:text-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving' || !editingItem.name.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  {saveStatus === 'saving' ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      Saving...
                    </>
                  ) : saveStatus === 'saved' ? (
                    <>
                      <Check className="w-4 h-4" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save
                    </>
                  )}
                </button>
              </div>
            </>
          ) : selectedItem ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <p>Click to edit</p>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <p>Select an item to edit or create a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
