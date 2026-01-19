/**
 * Generate Preset Editor
 * Attach final prompts to scenes and run generation
 */

import React, { useState, useEffect } from 'react'
import { Zap, Save, Play, FileText, Edit2, Check } from 'lucide-react'

interface GeneratePresetEditorProps {
  preset: any
  scenes: any[]
  currentSceneId?: string
  onSave: (updatedPreset: any) => void
  onGenerate: (preset: any, sceneId: string) => Promise<void>
}

export function GeneratePresetEditor({ preset, scenes, currentSceneId, onSave, onGenerate }: GeneratePresetEditorProps) {
  console.log('[GeneratePresetEditor] Component mounted with preset:', preset)
  console.log('[GeneratePresetEditor] currentSceneId:', currentSceneId)
  
  const [name, setName] = useState(preset.name || '')
  const [description, setDescription] = useState(preset.description || '')
  const [finalPrompt, setFinalPrompt] = useState(preset.systemTemplate || preset.finalPrompt || '')
  const [temperature, setTemperature] = useState(preset.temperature || 0.7)
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(currentSceneId || preset.sceneId || null)
  const [hasChanges, setHasChanges] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isEditingName, setIsEditingName] = useState(false)

  useEffect(() => {
    console.log('[GeneratePresetEditor] useEffect triggered')
    console.log('[GeneratePresetEditor] preset:', preset)
    console.log('[GeneratePresetEditor] currentSceneId:', currentSceneId)
    
    try {
      setName(preset.name || '')
      setDescription(preset.description || '')
      setFinalPrompt(preset.systemTemplate || preset.finalPrompt || '')
      setTemperature(preset.temperature || 0.7)
      setSelectedSceneId(currentSceneId || preset.sceneId || null)
      setHasChanges(false)
      
      console.log('[GeneratePresetEditor] State updated successfully')
    } catch (error) {
      console.error('[GeneratePresetEditor] Error in useEffect:', error)
    }
  }, [preset, currentSceneId])

  const handleSave = () => {
    const updated = {
      ...preset,
      name,
      description,
      systemTemplate: finalPrompt,
      temperature,
      sceneId: selectedSceneId,
      updatedAt: new Date().toISOString(),
    }
    onSave(updated)
    setHasChanges(false)
  }

  const handleGenerate = async () => {
    console.log('[GeneratePresetEditor] handleGenerate called')
    console.log('[GeneratePresetEditor] selectedSceneId:', selectedSceneId)
    
    if (!selectedSceneId) {
      alert('Please select a scene first')
      return
    }

    setIsGenerating(true)
    try {
      if (hasChanges) {
        console.log('[GeneratePresetEditor] Saving changes before generation')
        handleSave()
      }

      console.log('[GeneratePresetEditor] Calling onGenerate')
      await onGenerate({
        ...preset,
        name,
        systemTemplate: finalPrompt,
        temperature,
        sceneId: selectedSceneId,
      }, selectedSceneId)
      console.log('[GeneratePresetEditor] Generation completed')
    } catch (error) {
      console.error('[GeneratePresetEditor] Failed to generate:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleChange = () => {
    setHasChanges(true)
  }

  const selectedScene = scenes.find(s => s.id === selectedSceneId)

  return (
    <div className="h-full flex flex-col bg-zinc-900">
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <Zap className="w-5 h-5 text-gold-400" />
          <div className="flex-1">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    handleChange()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setIsEditingName(false)
                      if (hasChanges) handleSave()
                    }
                    if (e.key === 'Escape') setIsEditingName(false)
                  }}
                  className="text-lg font-semibold text-zinc-100 bg-zinc-800 border border-zinc-700 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-gold-500"
                  placeholder="Generate Preset Name"
                  autoFocus
                />
                <button
                  onClick={() => {
                    setIsEditingName(false)
                    if (hasChanges) handleSave()
                  }}
                  className="p-1.5 hover:bg-zinc-800 rounded transition-colors"
                  title="Save name"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h2 className="text-lg font-semibold text-zinc-100">{name}</h2>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-800 rounded transition-all"
                  title="Edit name"
                >
                  <Edit2 className="w-3.5 h-3.5 text-zinc-500" />
                </button>
              </div>
            )}
            <p className="text-sm text-zinc-500">{description || 'No description'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !selectedSceneId}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              isGenerating || !selectedSceneId
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-gold-500 hover:bg-gold-600 text-white'
            }`}
          >
            <Play className="w-4 h-4" />
            {isGenerating ? 'Generating...' : 'Generate'}
          </button>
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
            {hasChanges ? 'Save' : 'Saved'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Scene Selection */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Target Scene
          </label>
          <select
            value={selectedSceneId || ''}
            onChange={(e) => {
              setSelectedSceneId(e.target.value || null)
              handleChange()
            }}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="">Select a scene...</option>
            {scenes.map((scene) => (
              <option key={scene.id} value={scene.id}>
                {scene.path ? scene.path.join(' › ') : scene.title}
              </option>
            ))}
          </select>
          {selectedScene && (
            <div className="mt-2 p-3 bg-zinc-800/50 rounded-md border border-zinc-700/50">
              <div className="text-xs text-zinc-500 mb-1">Selected Scene</div>
              <div className="text-sm text-zinc-300">{selectedScene.title}</div>
              {selectedScene.beat && (
                <div className="text-xs text-zinc-500 mt-1">{selectedScene.beat}</div>
              )}
            </div>
          )}
        </div>

        {/* Final Prompt */}
        <div className="flex-1 flex flex-col">
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Final Prompt
            <span className="text-xs text-zinc-500 ml-2">(Ready to send to the model)</span>
          </label>
          <textarea
            value={finalPrompt}
            onChange={(e) => {
              setFinalPrompt(e.target.value)
              handleChange()
            }}
            className="flex-1 min-h-[400px] px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none font-mono text-sm leading-relaxed"
            placeholder="Paste or edit the final prompt here..."
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="px-4 py-3 bg-zinc-800/50 rounded-md border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Prompt Length</div>
            <div className="text-lg font-semibold text-zinc-100">{finalPrompt.length} chars</div>
          </div>
          <div className="px-4 py-3 bg-zinc-800/50 rounded-md border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Estimated Tokens</div>
            <div className="text-lg font-semibold text-zinc-100">~{Math.ceil(finalPrompt.length / 4)}</div>
          </div>
          <div className="px-4 py-3 bg-zinc-800/50 rounded-md border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-2">Temperature</div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => {
                  setTemperature(parseFloat(e.target.value))
                  handleChange()
                }}
                className="flex-1 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold-400 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-gold-500/20 hover:[&::-webkit-slider-thumb]:bg-gold-300 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-gold-400 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
              />
              <span className="text-sm font-semibold text-zinc-100 w-10">{temperature.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
