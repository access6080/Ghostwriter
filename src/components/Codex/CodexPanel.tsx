import { useState } from 'react'
import { useProjectStore } from '../../stores/project'
import { BookMarked, Sparkles } from 'lucide-react'
import { CodexList } from '../../features/codex/CodexList'
import { LoreSearch } from '../../features/codex/LoreSearch'
import { StateTimeline, SceneStatePanel } from '../../features/temporal-state'

type PanelTab = 'codex' | 'state'
type StateSubTab = 'timeline' | 'scene'

export function CodexPanel() {
  const { currentProject, activeSceneId } = useProjectStore()
  const [activeTab, setActiveTab] = useState<PanelTab>('codex')
  const [stateSubTab, setStateSubTab] = useState<StateSubTab>('timeline')
  const [searchExpanded, setSearchExpanded] = useState(false)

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
    <div className="h-full flex flex-col bg-[#0A0A0C]">
      {/* Main Tab Bar */}
      <div className="flex border-b border-gray-800/50">
        <button
          onClick={() => setActiveTab('codex')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all hover-glow ${
            activeTab === 'codex'
              ? 'text-white border-b-2 border-gold bg-gold/5'
              : 'text-gray-400 hover:text-gold hover:bg-gold/5'
          }`}
        >
          <BookMarked className="w-4 h-4" />
          Codex
        </button>
        <button
          onClick={() => setActiveTab('state')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all hover-glow ${
            activeTab === 'state'
              ? 'text-white border-b-2 border-gold bg-gold/5'
              : 'text-gray-400 hover:text-gold hover:bg-gold/5'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          State
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {activeTab === 'codex' && (
          <>
            {/* Collapsible Search */}
            <div className="border-b border-gray-800/50">
              <button
                onClick={() => setSearchExpanded(!searchExpanded)}
                className="w-full px-4 py-2 flex items-center justify-between text-xs text-gray-400 hover:text-gold hover:bg-gold/5 transition-all"
              >
                <span>Search Lore</span>
                <span className={`transition-transform ${searchExpanded ? 'rotate-180' : ''}`}>▼</span>
              </button>
              {searchExpanded && (
                <div className="max-h-80 overflow-hidden">
                  <LoreSearch />
                </div>
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <CodexList />
            </div>
          </>
        )}
        {activeTab === 'state' && (
          <>
            {/* State Sub-tabs */}
            <div className="flex border-b border-gray-800/50 bg-gray-900/50">
              <button
                onClick={() => setStateSubTab('timeline')}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-all hover-glow ${
                  stateSubTab === 'timeline'
                    ? 'text-white bg-gold/5 border-b-2 border-gold'
                    : 'text-gray-500 hover:text-gold'
                }`}
              >
                Timeline
              </button>
              <button
                onClick={() => {
                  if (activeSceneId) setStateSubTab('scene')
                }}
                disabled={!activeSceneId}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-all hover-glow ${
                  stateSubTab === 'scene'
                    ? 'text-white bg-gold/5 border-b-2 border-gold'
                    : activeSceneId
                    ? 'text-gray-500 hover:text-gold'
                    : 'text-gray-700 cursor-not-allowed'
                }`}
                title={!activeSceneId ? 'Select a scene to view its state' : undefined}
              >
                Scene State
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              {stateSubTab === 'timeline' && <StateTimeline />}
              {stateSubTab === 'scene' && activeSceneId && (
                <SceneStatePanel sceneId={activeSceneId} />
              )}
              {stateSubTab === 'scene' && !activeSceneId && (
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
          </>
        )}
      </div>
    </div>
  )
}
