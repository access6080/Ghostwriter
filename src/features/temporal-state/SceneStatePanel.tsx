/**
 * Scene State Panel
 * 
 * Displays and allows editing of entity states for the currently active scene.
 * This is an optional panel - users can ignore it entirely if they don't need
 * explicit state tracking.
 * 
 * Design Philosophy:
 * - Non-intrusive: Only shows entities that are referenced in the scene
 * - Expandable: Can add any entity from the codex to track
 * - Visual: Shows state changes with clear indicators
 */

import { useState, useMemo } from 'react'
import { ChevronDown, ChevronUp, Plus, RotateCcw, Sparkles } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { getEntityState, hasStateOverride, getSceneStateChanges } from './state-engine'
import { StateOverrideEditor } from './StateOverrideEditor'
import type { CodexEntry } from '../../../electron/project/types'

interface SceneStatePanelProps {
  sceneId: string
}

export function SceneStatePanel({ sceneId }: SceneStatePanelProps) {
  const { currentProject, getManuscriptNode, setEntityStateForScene, clearEntityStateForScene } = useProjectStore()
  const [expandedEntities, setExpandedEntities] = useState<Set<string>>(new Set())
  const [showAddEntity, setShowAddEntity] = useState(false)
  const [editingEntity, setEditingEntity] = useState<string | null>(null)

  const scene = getManuscriptNode(sceneId)
  
  // Get entities referenced in this scene
  const referencedEntities = useMemo(() => {
    if (!currentProject || !scene) return []
    const refs = scene.contextRefs || []
    return refs
      .map(id => currentProject.codex[id])
      .filter((entry): entry is CodexEntry => entry !== undefined)
  }, [currentProject, scene])

  // Get all state changes in this scene
  const stateChanges = useMemo(() => {
    if (!currentProject) return []
    return getSceneStateChanges(sceneId, currentProject)
  }, [sceneId, currentProject])

  // Get entities with overrides but not in contextRefs
  const additionalOverrides = useMemo(() => {
    if (!currentProject) return []
    const refIds = new Set(scene?.contextRefs || [])
    return stateChanges
      .filter(change => !refIds.has(change.entityId))
      .map(change => currentProject.codex[change.entityId])
      .filter((entry): entry is CodexEntry => entry !== undefined)
  }, [currentProject, scene, stateChanges])

  // Available entities to add (not already referenced or overridden)
  const availableEntities = useMemo(() => {
    if (!currentProject) return []
    const usedIds = new Set([
      ...(scene?.contextRefs || []),
      ...additionalOverrides.map(e => e.id),
    ])
    return Object.values(currentProject.codex).filter(e => !usedIds.has(e.id))
  }, [currentProject, scene, additionalOverrides])

  const toggleExpanded = (entityId: string) => {
    setExpandedEntities(prev => {
      const next = new Set(prev)
      if (next.has(entityId)) {
        next.delete(entityId)
      } else {
        next.add(entityId)
      }
      return next
    })
  }

  const handleResetToDefault = (entityId: string) => {
    clearEntityStateForScene(sceneId, entityId)
  }

  if (!currentProject || !scene) {
    return (
      <div className="p-4 text-gray-500 text-sm">
        <p>Select a scene to view entity states</p>
      </div>
    )
  }

  const allEntities = [...referencedEntities, ...additionalOverrides]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-gray-800">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            Scene State
          </h3>
          <button
            onClick={() => setShowAddEntity(!showAddEntity)}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
            title="Track an entity in this scene"
          >
            <Plus className="w-4 h-4 text-gray-400 hover:text-blue-400" />
          </button>
        </div>
        <p className="text-xs text-gray-500">
          {scene.title}
        </p>
      </div>

      {/* Add Entity Dropdown */}
      {showAddEntity && (
        <div className="p-2 border-b border-gray-800 bg-gray-900/50">
          <p className="text-xs text-gray-400 mb-2">Add entity to track:</p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {availableEntities.length === 0 ? (
              <p className="text-xs text-gray-500 italic">All entities are already tracked</p>
            ) : (
              availableEntities.map(entity => (
                <button
                  key={entity.id}
                  onClick={() => {
                    // Add an empty override to start tracking
                    setEntityStateForScene(sceneId, entity.id, {})
                    setShowAddEntity(false)
                    setExpandedEntities(prev => new Set([...prev, entity.id]))
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs hover:bg-gray-800 rounded transition-colors flex items-center gap-2"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    entity.type === 'character' ? 'bg-blue-400' :
                    entity.type === 'location' ? 'bg-green-400' :
                    entity.type === 'item' ? 'bg-yellow-400' : 'bg-purple-400'
                  }`} />
                  <span className="text-white">{entity.name}</span>
                  <span className="text-gray-500 capitalize">({entity.type})</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Entity State List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {allEntities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">No entities tracked</p>
            <p className="text-xs mt-1">
              Click + to add entities to this scene
            </p>
          </div>
        ) : (
          allEntities.map(entity => {
            const isExpanded = expandedEntities.has(entity.id)
            const hasOverride = currentProject ? hasStateOverride(sceneId, entity.id, currentProject) : false
            const currentState = currentProject ? getEntityState(sceneId, entity.id, currentProject) : {}
            const isEditing = editingEntity === entity.id

            return (
              <div
                key={entity.id}
                className={`bg-gray-800/50 border rounded overflow-hidden transition-colors ${
                  hasOverride ? 'border-purple-500/50' : 'border-gray-700'
                }`}
              >
                {/* Entity Header */}
                <button
                  onClick={() => toggleExpanded(entity.id)}
                  className="w-full p-2 flex items-center justify-between hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      entity.type === 'character' ? 'bg-blue-400' :
                      entity.type === 'location' ? 'bg-green-400' :
                      entity.type === 'item' ? 'bg-yellow-400' : 'bg-purple-400'
                    }`} />
                    <span className="text-sm text-white truncate">{entity.name}</span>
                    {hasOverride && (
                      <span className="text-xs px-1.5 py-0.5 bg-purple-900/50 text-purple-300 rounded">
                        modified
                      </span>
                    )}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {/* Expanded State View */}
                {isExpanded && (
                  <div className="border-t border-gray-700 p-2 bg-gray-900/30">
                    {isEditing ? (
                      <StateOverrideEditor
                        entityId={entity.id}
                        sceneId={sceneId}
                        onClose={() => setEditingEntity(null)}
                      />
                    ) : (
                      <>
                        {/* Current State Display */}
                        <div className="space-y-1 mb-3">
                          {Object.keys(currentState).length === 0 ? (
                            <p className="text-xs text-gray-500 italic">No state defined</p>
                          ) : (
                            Object.entries(currentState).map(([key, value]) => {
                              const isOverridden = currentProject?.timeline[sceneId]?.[entity.id]?.[key] !== undefined
                              return (
                                <div
                                  key={key}
                                  className={`flex justify-between text-xs ${
                                    isOverridden ? 'text-purple-300' : 'text-gray-400'
                                  }`}
                                >
                                  <span>{key}:</span>
                                  <span className="font-mono text-white">
                                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                  </span>
                                </div>
                              )
                            })
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingEntity(entity.id)}
                            className="flex-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded transition-colors text-white"
                          >
                            Edit State
                          </button>
                          {hasOverride && (
                            <button
                              onClick={() => handleResetToDefault(entity.id)}
                              className="p-1 hover:bg-gray-700 rounded transition-colors"
                              title="Reset to default state"
                            >
                              <RotateCcw className="w-4 h-4 text-gray-400 hover:text-yellow-400" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Footer with state change count */}
      {stateChanges.length > 0 && (
        <div className="p-2 border-t border-gray-800 bg-gray-900/50">
          <p className="text-xs text-purple-400">
            {stateChanges.length} state override{stateChanges.length !== 1 ? 's' : ''} in this scene
          </p>
        </div>
      )}
    </div>
  )
}
