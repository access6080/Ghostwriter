import { useState } from 'react'
import { Database, Loader2, Trash2, ChevronDown, Info } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { showSuccess, showError, showProgress, dismissProgress } from '../../utils/toast'

type AutoIndexMode = 'off' | 'on-load' | 'on-save'

const STORAGE_KEY = 'ghostwriter:vector-db-settings'

interface VectorDbSettings {
  autoIndexMode: AutoIndexMode
}

function getVectorDbSettings(): VectorDbSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Failed to load vector DB settings:', error)
  }
  return { autoIndexMode: 'on-load' } // Default
}

function saveVectorDbSettings(settings: VectorDbSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch (error) {
    console.error('Failed to save vector DB settings:', error)
  }
}

export function GeneralSettings() {
  const { currentProject, filePath } = useProjectStore()
  const [settings, setSettings] = useState<VectorDbSettings>(getVectorDbSettings())
  const [clearing, setClearing] = useState(false)

  const handleAutoIndexChange = (mode: AutoIndexMode) => {
    const newSettings = { ...settings, autoIndexMode: mode }
    setSettings(newSettings)
    saveVectorDbSettings(newSettings)
    showSuccess(`Auto-index mode: ${mode === 'off' ? 'Disabled' : mode === 'on-load' ? 'On project load' : 'On save'}`)
  }

  const handleClearIndex = async () => {
    if (!filePath || !currentProject) {
      showError('No project loaded')
      return
    }

    const confirmed = window.confirm(
      'This will clear all indexed codex entries from the vector database. ' +
      'The index will be rebuilt automatically based on your auto-index settings. Continue?'
    )
    
    if (!confirmed) return

    setClearing(true)
    const toastId = showProgress('Clearing vector database...')

    try {
      const response = await window.ghostwriter.ai.rebuildIndex(filePath, [])
      
      if (response.success) {
        dismissProgress(toastId)
        showSuccess('Vector database cleared successfully')
      } else {
        dismissProgress(toastId)
        showError(response.error || 'Failed to clear database')
      }
    } catch (error) {
      dismissProgress(toastId)
      showError(error instanceof Error ? error.message : 'Failed to clear database')
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="flex-1 relative h-full bg-gray-900/50">
      <div className="absolute inset-0 overflow-y-auto p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
          <div className="p-2 bg-purple-500/10 rounded-lg">
            <Database className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-100">Vector Database</h2>
            <p className="text-xs text-gray-500">Manage AI indexing and storage settings</p>
          </div>
        </div>

        {/* Auto-Index Section */}
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-5 flex items-center justify-between gap-4 transition-colors hover:border-gray-600/50 group">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-200 mb-1 group-hover:text-purple-400 transition-colors">
              Auto-Indexing Strategy
            </label>
            <p className="text-xs text-gray-500 leading-relaxed max-w-md">
              Determine when the application should automatically update the vector index with your project changes.
            </p>
          </div>
          
          <div className="relative min-w-[200px]">
            <select
              value={settings.autoIndexMode}
              onChange={(e) => handleAutoIndexChange(e.target.value as AutoIndexMode)}
              className="w-full appearance-none bg-gray-900 border border-gray-700 text-gray-200 text-sm rounded-lg pl-4 pr-10 py-2.5 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all cursor-pointer hover:bg-gray-800"
            >
              <option value="off">Manual Only</option>
              <option value="on-load">On Project Load</option>
              <option value="on-save">On File Save</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>
        </div>

        {/* Maintenance Section */}
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-5 flex items-center justify-between gap-4 transition-colors hover:border-gray-600/50 group">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-200 mb-1 group-hover:text-red-400 transition-colors">
              Clear Database
            </label>
            <p className="text-xs text-gray-500 leading-relaxed max-w-md">
              Remove all indexed vectors for the current project. This action cannot be undone and will require re-indexing.
            </p>
          </div>

          <button
            onClick={handleClearIndex}
            disabled={!currentProject || clearing}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-[200px] justify-center"
          >
            {clearing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Clearing...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Clear Index</span>
              </>
            )}
          </button>
        </div>

        {/* Info/Status Section */}
        {!currentProject && (
           <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-4 flex items-start gap-3">
             <div className="mt-0.5">
               <Info className="w-4 h-4 text-blue-400" />
             </div>
             <p className="text-xs text-blue-300/80">
               Please open a project to configure project-specific vector settings.
             </p>
           </div>
        )}

      </div>
    </div>
  )
}

// Export the settings getter for use in other parts of the app
export { getVectorDbSettings, type AutoIndexMode, type VectorDbSettings }
