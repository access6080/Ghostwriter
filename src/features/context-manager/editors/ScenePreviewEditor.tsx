/**
 * Scene Preview Editor
 * View and edit scene metadata (title, beat, etc.)
 */

import React, { useState, useEffect } from 'react'
import { ScrollText, Save, ChevronRight } from 'lucide-react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface ScenePreviewEditorProps {
  scene: any
  onSave: (updatedScene: any) => void
}

export function ScenePreviewEditor({ scene, onSave }: ScenePreviewEditorProps) {
  const [title, setTitle] = useState(scene.title || '')
  const [beat, setBeat] = useState(scene.beat || '')
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    setTitle(scene.title || '')
    setBeat(scene.beat || '')
    setHasChanges(false)
  }, [scene])

  const handleSave = () => {
    const updatedScene = {
      ...scene,
      title,
      beat,
    }
    onSave(updatedScene)
    setHasChanges(false)
  }

  const handleChange = () => {
    setHasChanges(true)
  }

  return (
    <div className="h-full flex flex-col bg-zinc-900">
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ScrollText className="w-5 h-5 text-blue-400" />
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">Scene Preview</h2>
            {scene.path && scene.path.length > 1 && (
              <div className="flex items-center gap-1 text-xs text-zinc-500 mt-1">
                {scene.path.slice(0, -1).map((part: string, i: number) => (
                  <React.Fragment key={i}>
                    {i > 0 && <ChevronRight className="w-3 h-3" />}
                    <span>{part}</span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={!hasChanges}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            hasChanges
              ? 'bg-blue-500 hover:bg-blue-600 text-white'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <Save className="w-4 h-4" />
          {hasChanges ? 'Save Changes' : 'Saved'}
        </button>
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Title Field */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Scene Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              handleChange()
            }}
            className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter scene title..."
          />
        </div>

        {/* Beat Field */}
        <div className="flex-1 flex flex-col">
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Story Beat
            <span className="text-xs text-zinc-500 ml-2">(Summary/synopsis of what happens)</span>
          </label>
          <textarea
            value={beat}
            onChange={(e) => {
              setBeat(e.target.value)
              handleChange()
            }}
            className="flex-1 min-h-[200px] px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm leading-relaxed"
            placeholder="Describe what happens in this scene..."
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="px-4 py-3 bg-zinc-800/50 rounded-md border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Word Count</div>
            <div className="text-lg font-semibold text-zinc-100">{scene.wordCount || 0}</div>
          </div>
          <div className="px-4 py-3 bg-zinc-800/50 rounded-md border border-zinc-700/50">
            <div className="text-xs text-zinc-500 mb-1">Scene ID</div>
            <div className="text-xs font-mono text-zinc-400 truncate">{scene.id}</div>
          </div>
        </div>

        {/* Location Breadcrumb */}
        {scene.path && (
          <div className="pt-4 border-t border-zinc-800">
            <div className="text-xs text-zinc-500 mb-2">Location in Manuscript</div>
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              {scene.path.map((part: string, i: number) => (
                <React.Fragment key={i}>
                  {i > 0 && <ChevronRight className="w-4 h-4 text-zinc-600" />}
                  <span className={i === scene.path.length - 1 ? 'text-zinc-200 font-medium' : ''}>
                    {part}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
