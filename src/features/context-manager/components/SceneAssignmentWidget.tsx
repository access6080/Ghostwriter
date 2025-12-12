/**
 * Scene Assignment Widget - Assign Context Packages and Prompt Presets to scenes
 */

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings2, X, Check, RotateCcw } from 'lucide-react'

interface ContextPackage {
  id: string
  name: string
  description?: string
}

interface PromptPreset {
  id: string
  name: string
  description?: string
}

interface Configuration {
  contextPackages: ContextPackage[]
  promptPresets: PromptPreset[]
  defaultContextRef: string
  defaultPromptRef: string
}

interface SceneAssignmentWidgetProps {
  projectId: string
  sceneId: string
  sceneName: string
  isOpen: boolean
  onClose: () => void
  onAssigned?: () => void
}

export default function SceneAssignmentWidget({
  projectId,
  sceneId,
  sceneName,
  isOpen,
  onClose,
  onAssigned,
}: SceneAssignmentWidgetProps) {
  const [configuration, setConfiguration] = useState<Configuration | null>(null)
  const [selectedContextRef, setSelectedContextRef] = useState<string | null>(null)
  const [selectedPromptRef, setSelectedPromptRef] = useState<string | null>(null)
  const [originalContextRef, setOriginalContextRef] = useState<string | null>(null)
  const [originalPromptRef, setOriginalPromptRef] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  useEffect(() => {
    if (isOpen && projectId && sceneId && contextManagerApi) {
      loadConfiguration()
      loadSceneConfig()
    }
  }, [isOpen, projectId, sceneId])

  const loadConfiguration = async () => {
    if (!contextManagerApi) return

    try {
      const result = await contextManagerApi.getConfiguration(projectId)
      if (result.success) {
        setConfiguration(result.configuration)
      }
    } catch (err) {
      console.error('Failed to load configuration:', err)
    }
  }

  const loadSceneConfig = async () => {
    if (!contextManagerApi) return

    setIsLoading(true)

    try {
      const result = await contextManagerApi.getSceneConfig(projectId, sceneId)
      if (result.success) {
        // Store original values
        setOriginalContextRef(result.sceneOverrides.contextPackageRef || null)
        setOriginalPromptRef(result.sceneOverrides.promptPresetRef || null)
        
        // Set selected values (null means use project default)
        setSelectedContextRef(result.sceneOverrides.contextPackageRef || null)
        setSelectedPromptRef(result.sceneOverrides.promptPresetRef || null)
      }
    } catch (err) {
      console.error('Failed to load scene config:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApply = async () => {
    if (!contextManagerApi) return

    setIsSaving(true)

    try {
      const result = await contextManagerApi.assignSceneConfig(
        projectId,
        sceneId,
        {
          contextPackageRef: selectedContextRef,
          promptPresetRef: selectedPromptRef,
        }
      )

      if (result.success) {
        setOriginalContextRef(selectedContextRef)
        setOriginalPromptRef(selectedPromptRef)
        onAssigned?.()
        onClose()
      } else {
        alert(result.error || 'Failed to assign configuration')
      }
    } catch (err) {
      alert(String(err))
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = async () => {
    if (!contextManagerApi) return

    setIsSaving(true)

    try {
      const result = await contextManagerApi.assignSceneConfig(
        projectId,
        sceneId,
        {
          contextPackageRef: null,
          promptPresetRef: null,
        }
      )

      if (result.success) {
        setSelectedContextRef(null)
        setSelectedPromptRef(null)
        setOriginalContextRef(null)
        setOriginalPromptRef(null)
        onAssigned?.()
        onClose()
      } else {
        alert(result.error || 'Failed to reset configuration')
      }
    } catch (err) {
      alert(String(err))
    } finally {
      setIsSaving(false)
    }
  }

  const hasChanges = () => {
    return (
      selectedContextRef !== originalContextRef ||
      selectedPromptRef !== originalPromptRef
    )
  }

  const isUsingDefaults = () => {
    return selectedContextRef === null && selectedPromptRef === null
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-gray-900 rounded-lg shadow-2xl border border-gray-800 w-full max-w-md overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
            <div>
              <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
                <Settings2 className="w-5 h-5" />
                Scene Configuration
              </h3>
              <p className="text-sm text-gray-400 mt-0.5">{sceneName}</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
              </div>
            ) : configuration ? (
              <>
                {/* Context Package Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Context Package
                  </label>
                  <select
                    value={selectedContextRef || ''}
                    onChange={(e) => setSelectedContextRef(e.target.value || null)}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">
                      [Project Default: {
                        configuration.contextPackages.find(
                          (p) => p.id === configuration.defaultContextRef
                        )?.name || 'Unknown'
                      }]
                    </option>
                    {configuration.contextPackages
                      .filter((p) => p.id !== configuration.defaultContextRef)
                      .map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name}
                        </option>
                      ))}
                  </select>
                  {selectedContextRef && (
                    <p className="text-xs text-gray-500 mt-1">
                      {configuration.contextPackages.find((p) => p.id === selectedContextRef)
                        ?.description}
                    </p>
                  )}
                </div>

                {/* Prompt Preset Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Prompt Preset
                  </label>
                  <select
                    value={selectedPromptRef || ''}
                    onChange={(e) => setSelectedPromptRef(e.target.value || null)}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">
                      [Project Default: {
                        configuration.promptPresets.find(
                          (p) => p.id === configuration.defaultPromptRef
                        )?.name || 'Unknown'
                      }]
                    </option>
                    {configuration.promptPresets
                      .filter((p) => p.id !== configuration.defaultPromptRef)
                      .map((preset) => (
                        <option key={preset.id} value={preset.id}>
                          {preset.name}
                        </option>
                      ))}
                  </select>
                  {selectedPromptRef && (
                    <p className="text-xs text-gray-500 mt-1">
                      {configuration.promptPresets.find((p) => p.id === selectedPromptRef)
                        ?.description}
                    </p>
                  )}
                </div>

                {/* Info */}
                {isUsingDefaults() && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                    <p className="text-sm text-blue-300">
                      This scene will use the project default settings.
                    </p>
                  </div>
                )}

                {!isUsingDefaults() && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
                    <p className="text-sm text-purple-300">
                      Custom configuration will be applied to this scene.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>Failed to load configuration</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-800 bg-gray-900/50">
            <button
              onClick={handleReset}
              disabled={isSaving || isUsingDefaults()}
              className="px-4 py-2 text-gray-400 hover:text-gray-200 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to Default
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2 text-gray-400 hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={isSaving || !hasChanges()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Applying...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Apply
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
