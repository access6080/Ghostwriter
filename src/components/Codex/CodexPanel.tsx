import { useState } from 'react'
import { useProjectStore } from '../../stores/project'
import { BookMarked, Clock, Sparkles, Search } from 'lucide-react'
import { CodexList } from '../../features/codex/CodexList'
import { LoreSearch } from '../../features/codex/LoreSearch'
import { StateTimeline, SceneStatePanel } from '../../features/temporal-state'

type PanelTab = 'codex' | 'timeline' | 'scene-state' | 'search'

export function CodexPanel() {
  const { currentProject, activeSceneId } = useProjectStore()
  const [activeTab, setActiveTab] = useState<PanelTab>('codex')

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center text-gray-400">
          <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No project loaded</p>
          <p className="text-xs mt-1">Codex will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Tab Bar */}
      <div className="flex border-b border-gray-800">
        <button
          onClick={() => setActiveTab('codex')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
            activeTab === 'codex'
              ? 'text-white border-b-2 border-blue-500 bg-gray-800/50'
              : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
          }`}
        >
          <BookMarked className="w-3.5 h-3.5" />
          Codex
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
            activeTab === 'search'
              ? 'text-white border-b-2 border-purple-500 bg-gray-800/50'
              : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          Search
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
            activeTab === 'timeline'
              ? 'text-white border-b-2 border-blue-500 bg-gray-800/50'
              : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Timeline
        </button>
        <button
          onClick={() => setActiveTab('scene-state')}
          disabled={!activeSceneId}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
            activeTab === 'scene-state'
              ? 'text-white border-b-2 border-purple-500 bg-gray-800/50'
              : activeSceneId
              ? 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              : 'text-gray-600 cursor-not-allowed'
          }`}
          title={!activeSceneId ? 'Select a scene to view its state' : undefined}
        >
          <Sparkles className="w-3.5 h-3.5" />
          State
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'codex' && <CodexList />}
        {activeTab === 'search' && <LoreSearch />}
        {activeTab === 'timeline' && <StateTimeline />}
        {activeTab === 'scene-state' && activeSceneId && (
          <SceneStatePanel sceneId={activeSceneId} />
        )}
        {activeTab === 'scene-state' && !activeSceneId && (
          <div className="h-full flex items-center justify-center p-6">
            <div className="text-center text-gray-500">
              <Sparkles className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No scene selected</p>
              <p className="text-xs mt-1">
                Click a scene in the beat sheet to view its entity states
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
