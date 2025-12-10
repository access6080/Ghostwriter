/**
 * State Timeline
 * 
 * Visualizes where entity states change across the manuscript.
 * Shows a horizontal view of scenes with markers indicating state modifications.
 * 
 * This is useful for:
 * - Finding where a character's state changes
 * - Identifying potential continuity issues
 * - Jumping to scenes where specific changes occur
 */

import { useMemo, useState } from 'react'
import { Clock, ChevronDown, ChevronUp, MapPin } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { useEditorStore } from '../prose-editor/editor-store'
import { flattenScenes, getEntityStateChanges } from './state-engine'
import type { CodexEntry } from '../../../electron/project/types'

interface StateTimelineProps {
  entityId?: string // If provided, show timeline for specific entity
}

export function StateTimeline({ entityId }: StateTimelineProps) {
  const { currentProject } = useProjectStore()
  const { openTab } = useEditorStore()
  const [expandedEntity, setExpandedEntity] = useState<string | null>(entityId || null)
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null)

  // Get all scenes in order
  const scenes = useMemo(() => {
    if (!currentProject) return []
    return flattenScenes(currentProject.manuscript)
  }, [currentProject])

  // Get entities with state changes
  const entitiesWithChanges = useMemo(() => {
    if (!currentProject) return []
    
    const entityChanges: { entity: CodexEntry; changeCount: number; sceneIds: Set<string> }[] = []
    
    for (const entity of Object.values(currentProject.codex)) {
      const changes = getEntityStateChanges(entity.id, currentProject)
      if (changes.length > 0) {
        entityChanges.push({
          entity,
          changeCount: changes.length,
          sceneIds: new Set(changes.map(c => c.sceneId)),
        })
      }
    }

    // Sort by change count (most changes first)
    return entityChanges.sort((a, b) => b.changeCount - a.changeCount)
  }, [currentProject])

  // Get changes for the expanded entity
  const expandedEntityChanges = useMemo(() => {
    if (!currentProject || !expandedEntity) return []
    return getEntityStateChanges(expandedEntity, currentProject)
  }, [currentProject, expandedEntity])

  const handleJumpToScene = (sceneId: string, sceneTitle: string) => {
    openTab(sceneId, 'scene', sceneTitle)
    setSelectedSceneId(sceneId)
  }

  if (!currentProject) {
    return (
      <div className="p-4 text-gray-500 text-sm">
        <p>No project loaded</p>
      </div>
    )
  }

  if (scenes.length === 0) {
    return (
      <div className="p-4 text-gray-500 text-sm">
        <p>No scenes in manuscript</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" />
          State Timeline
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {entitiesWithChanges.length} entit{entitiesWithChanges.length !== 1 ? 'ies' : 'y'} with state changes
        </p>
      </div>

      {/* Timeline Content */}
      <div className="flex-1 overflow-y-auto">
        {entitiesWithChanges.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <p className="text-sm">No state changes recorded</p>
            <p className="text-xs mt-1">
              Modify entity states in scenes to see the timeline
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {entitiesWithChanges.map(({ entity, changeCount, sceneIds }) => {
              const isExpanded = expandedEntity === entity.id

              return (
                <div
                  key={entity.id}
                  className="bg-gray-800/50 border border-gray-700 rounded overflow-hidden"
                >
                  {/* Entity Header */}
                  <button
                    onClick={() => setExpandedEntity(isExpanded ? null : entity.id)}
                    className="w-full p-2 flex items-center justify-between hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        entity.type === 'character' ? 'bg-blue-400' :
                        entity.type === 'location' ? 'bg-green-400' :
                        entity.type === 'item' ? 'bg-yellow-400' : 'bg-purple-400'
                      }`} />
                      <span className="text-sm text-white truncate">{entity.name}</span>
                      <span className="text-xs text-gray-500">
                        ({changeCount} change{changeCount !== 1 ? 's' : ''})
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    )}
                  </button>

                  {/* Mini Timeline Bar */}
                  <div className="px-2 pb-2">
                    <div className="h-2 bg-gray-900 rounded-full relative overflow-hidden">
                      {scenes.map((scene, index) => {
                        const hasChange = sceneIds.has(scene.id)
                        const width = 100 / scenes.length
                        const isSelected = selectedSceneId === scene.id

                        return (
                          <div
                            key={scene.id}
                            className={`absolute top-0 h-full cursor-pointer transition-colors ${
                              hasChange 
                                ? isSelected 
                                  ? 'bg-purple-400' 
                                  : 'bg-purple-600 hover:bg-purple-500' 
                                : 'hover:bg-gray-700'
                            }`}
                            style={{
                              left: `${index * width}%`,
                              width: `${width}%`,
                            }}
                            title={`${scene.title}${hasChange ? ' (state change)' : ''}`}
                            onClick={() => {
                              if (hasChange) {
                                handleJumpToScene(scene.id, scene.title)
                              }
                            }}
                          />
                        )
                      })}
                    </div>
                  </div>

                  {/* Expanded Change Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-700 p-2 bg-gray-900/30 space-y-2">
                      {expandedEntityChanges.map((change, index) => (
                        <button
                          key={`${change.sceneId}-${index}`}
                          onClick={() => handleJumpToScene(change.sceneId, change.sceneTitle)}
                          className={`w-full text-left p-2 rounded hover:bg-gray-800 transition-colors ${
                            selectedSceneId === change.sceneId ? 'bg-gray-800 ring-1 ring-purple-500' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <MapPin className="w-3 h-3 text-purple-400" />
                            <span className="text-xs text-white font-medium">
                              {change.sceneTitle}
                            </span>
                          </div>
                          <div className="pl-5 space-y-0.5">
                            {change.changedKeys.map(key => (
                              <div key={key} className="text-xs text-gray-400 flex gap-2">
                                <span className="text-purple-300">{key}:</span>
                                <span className="text-white font-mono">
                                  {typeof change.newValues[key] === 'object'
                                    ? JSON.stringify(change.newValues[key])
                                    : String(change.newValues[key])}
                                </span>
                              </div>
                            ))}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer Legend */}
      <div className="p-2 border-t border-gray-800 bg-gray-900/50">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <div className="w-3 h-2 bg-purple-600 rounded" />
            <span>State change</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-2 bg-gray-700 rounded" />
            <span>No change</span>
          </div>
        </div>
      </div>
    </div>
  )
}
