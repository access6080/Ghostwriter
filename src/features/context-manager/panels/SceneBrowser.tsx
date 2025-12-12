/**
 * Scene Browser Component
 * Browse manuscript structure and quickly switch between scenes
 */

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Book,
  Drama,
  BookOpen,
  FileText,
  ChevronRight,
  Search,
  Settings2,
  Zap,
} from 'lucide-react'
import SceneAssignmentWidget from '../components/SceneAssignmentWidget'

// Define ManuscriptNode type locally to avoid import path issues
interface ManuscriptNode {
  id: string
  type: 'book' | 'act' | 'chapter' | 'scene'
  title: string
  description?: string
  metadata?: Record<string, any>
  children: ManuscriptNode[]
  prose?: string
}

interface SceneBrowserState {
  manuscript: ManuscriptNode[]
  expandedNodes: Set<string>
  selectedSceneId: string | null
  searchQuery: string
  filterType: 'all' | 'book' | 'act' | 'chapter' | 'scene'
  sceneConfigs: Map<string, { hasCustomConfig: boolean }>
  assignmentWidgetOpen: boolean
  assignmentSceneId: string | null
  assignmentSceneName: string | null
}

export default function SceneBrowser() {
  const [state, setState] = useState<SceneBrowserState>({
    manuscript: [],
    expandedNodes: new Set(),
    selectedSceneId: null,
    searchQuery: '',
    filterType: 'all',
    sceneConfigs: new Map(),
    assignmentWidgetOpen: false,
    assignmentSceneId: null,
    assignmentSceneName: null,
  })

  const [contextManagerState, setContextManagerState] = useState<any>(null)

  // Check if Context Manager API is available
  // Cast to any to bypass TypeScript server caching issues
  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  useEffect(() => {
    if (!contextManagerApi) return

    loadContextManagerState()
    loadManuscript()

    const unsubStateUpdate = contextManagerApi.onStateUpdate((newState: any) => {
      setContextManagerState(newState)
      setState(prev => ({ ...prev, selectedSceneId: newState.currentSceneId }))
    })

    const unsubSceneChanged = contextManagerApi.onSceneChanged((data: any) => {
      setState(prev => ({ ...prev, selectedSceneId: data.sceneId }))
    })

    const unsubSceneConfigUpdated = contextManagerApi.onSceneConfigUpdated?.(() => {
      loadSceneConfigs()
    })

    return () => {
      unsubStateUpdate?.()
      unsubSceneChanged?.()
      unsubSceneConfigUpdated?.()
    }
  }, [contextManagerApi])

  const loadContextManagerState = async () => {
    if (!contextManagerApi) return
    try {
      const result = await contextManagerApi.getState()
      setContextManagerState(result)
      setState(prev => ({ ...prev, selectedSceneId: result?.currentSceneId }))
    } catch (err) {
      console.error('Failed to load context manager state:', err)
    }
  }

  const loadManuscript = async () => {
    if (!contextManagerApi) return
    try {
      const cmState = await contextManagerApi.getState()
      if (!cmState?.currentProjectId) return

      const result = await contextManagerApi.getManuscript(cmState.currentProjectId)
      if (result.success && result.manuscript) {
        setState(prev => ({ ...prev, manuscript: result.manuscript }))
        
        // Auto-expand to show current scene
        if (cmState.currentSceneId) {
          autoExpandToScene(result.manuscript, cmState.currentSceneId)
        }

        // Load scene configurations
        loadSceneConfigs()
      }
    } catch (err) {
      console.error('Failed to load manuscript:', err)
    }
  }

  const loadSceneConfigs = async () => {
    if (!contextManagerApi) return
    try {
      const cmState = await contextManagerApi.getState()
      if (!cmState?.currentProjectId) return

      const sceneIds = collectSceneIds(state.manuscript)
      const configMap = new Map<string, { hasCustomConfig: boolean }>()

      for (const sceneId of sceneIds) {
        const result = await contextManagerApi.getSceneConfig(cmState.currentProjectId, sceneId)
        if (result.success && result.sceneConfig) {
          const hasCustomConfig = !!(
            result.sceneConfig.contextPackageRef || 
            result.sceneConfig.promptPresetRef
          )
          configMap.set(sceneId, { hasCustomConfig })
        }
      }

      setState(prev => ({ ...prev, sceneConfigs: configMap }))
    } catch (err) {
      console.error('Failed to load scene configs:', err)
    }
  }

  const collectSceneIds = (nodes: ManuscriptNode[]): string[] => {
    const ids: string[] = []
    for (const node of nodes) {
      if (node.type === 'scene') {
        ids.push(node.id)
      }
      if (node.children) {
        ids.push(...collectSceneIds(node.children))
      }
    }
    return ids
  }

  const autoExpandToScene = (nodes: ManuscriptNode[], sceneId: string, parentIds: string[] = []) => {
    for (const node of nodes) {
      if (node.id === sceneId) {
        setState(prev => ({
          ...prev,
          expandedNodes: new Set([...parentIds, ...prev.expandedNodes]),
        }))
        return true
      }
      
      if (node.children && node.children.length > 0) {
        if (autoExpandToScene(node.children, sceneId, [...parentIds, node.id])) {
          return true
        }
      }
    }
    return false
  }

  const toggleNode = (nodeId: string) => {
    setState(prev => {
      const expanded = new Set(prev.expandedNodes)
      if (expanded.has(nodeId)) {
        expanded.delete(nodeId)
      } else {
        expanded.add(nodeId)
      }
      return { ...prev, expandedNodes: expanded }
    })
  }

  const selectScene = async (sceneId: string, projectId: string) => {
    if (!contextManagerApi) return
    try {
      await contextManagerApi.setScene(projectId, sceneId)
    } catch (err) {
      console.error('Failed to set scene:', err)
    }
  }

  const openAssignmentWidget = (sceneId: string, sceneName: string) => {
    setState(prev => ({
      ...prev,
      assignmentWidgetOpen: true,
      assignmentSceneId: sceneId,
      assignmentSceneName: sceneName,
    }))
  }

  const closeAssignmentWidget = (shouldRefresh = false) => {
    setState(prev => ({
      ...prev,
      assignmentWidgetOpen: false,
      assignmentSceneId: null,
      assignmentSceneName: null,
    }))
    if (shouldRefresh) {
      loadSceneConfigs()
    }
  }

  const filterNodes = (nodes: ManuscriptNode[]): ManuscriptNode[] => {
    if (!state.searchQuery && state.filterType === 'all') return nodes

    return nodes
      .map(node => {
        const matchesSearch = state.searchQuery
          ? node.title.toLowerCase().includes(state.searchQuery.toLowerCase())
          : true
        
        const matchesFilter = state.filterType === 'all' || node.type === state.filterType

        const filteredChildren = node.children ? filterNodes(node.children) : []

        if (matchesSearch && matchesFilter) {
          return { ...node, children: filteredChildren }
        }

        if (filteredChildren.length > 0) {
          return { ...node, children: filteredChildren }
        }

        return null
      })
      .filter(Boolean) as ManuscriptNode[]
  }

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'book': return <Book className="w-4 h-4" />
      case 'act': return <Drama className="w-4 h-4" />
      case 'chapter': return <BookOpen className="w-4 h-4" />
      case 'scene': return <FileText className="w-4 h-4" />
      default: return <FileText className="w-4 h-4" />
    }
  }

  const renderNode = (node: ManuscriptNode, depth: number = 0) => {
    const hasChildren = node.children && node.children.length > 0
    const isExpanded = state.expandedNodes.has(node.id)
    const isSelected = node.id === state.selectedSceneId
    const isScene = node.type === 'scene'
    const hasCustomConfig = isScene && state.sceneConfigs.get(node.id)?.hasCustomConfig

    return (
      <div key={node.id}>
        <div className="flex items-center group">
          <button
            onClick={() => {
              if (hasChildren) {
                toggleNode(node.id)
              }
              if (isScene && contextManagerState?.currentProjectId) {
                selectScene(node.id, contextManagerState.currentProjectId)
              }
            }}
            className={`
              flex-1 text-left px-3 py-2 flex items-center gap-2 transition-all
              ${isSelected 
                ? 'bg-yellow-500/20 text-yellow-400 border-l-2 border-yellow-500' 
                : 'hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 border-l-2 border-transparent'
              }
            `}
            style={{ paddingLeft: `${12 + depth * 16}px` }}
          >
            {hasChildren && (
              <motion.div
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronRight className="w-3 h-3" />
              </motion.div>
            )}
            
            {!hasChildren && <div className="w-3" />}
            
            <span className={isSelected ? 'text-yellow-400' : 'text-zinc-500'}>
              {getNodeIcon(node.type)}
            </span>
            
            <span className="text-sm flex-1 truncate">{node.title}</span>
            
            {hasCustomConfig && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded text-blue-400">
                <Zap className="w-3 h-3" />
                <span className="text-[10px] font-medium">Custom</span>
              </div>
            )}
            
            {node.type === 'scene' && node.prose && (
              <span className="text-xs text-zinc-600">
                {node.prose.length} chars
              </span>
            )}
          </button>

          {isScene && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                openAssignmentWidget(node.id, node.title)
              }}
              className="mr-2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-all"
              title="Assign configuration"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <AnimatePresence>
          {hasChildren && isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              {node.children.map(child => renderNode(child, depth + 1))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  const filteredManuscript = filterNodes(state.manuscript)

  return (
    <div className="flex-1 flex flex-col bg-zinc-950">
      {/* Header */}
      <div className="h-12 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between px-4">
        <h2 className="text-sm font-medium text-zinc-100">Scene Browser</h2>
      </div>

      {/* Search & Filter */}
      <div className="p-3 space-y-2 border-b border-zinc-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={state.searchQuery}
            onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
            placeholder="Search scenes..."
            className="w-full pl-9 pr-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-yellow-500"
          />
        </div>

        <div className="flex gap-1">
          {(['all', 'book', 'act', 'chapter', 'scene'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setState(prev => ({ ...prev, filterType: filter }))}
              className={`
                flex-1 px-2 py-1 rounded text-xs font-medium transition-all
                ${state.filterType === filter
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-800'
                }
              `}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tree View */}
      <div className="flex-1 overflow-auto">
        {filteredManuscript.length > 0 ? (
          <div className="py-2">
            {filteredManuscript.map(node => renderNode(node))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-zinc-600">
            <FileText className="w-12 h-12 mb-2" />
            <p className="text-sm">No scenes found</p>
            {state.searchQuery && (
              <p className="text-xs mt-1">Try a different search term</p>
            )}
          </div>
        )}
      </div>

      {/* Stats Footer */}
      {filteredManuscript.length > 0 && (
        <div className="h-10 bg-zinc-900/50 border-t border-zinc-800 flex items-center justify-between px-4 text-xs text-zinc-500">
          <span>
            {countScenes(filteredManuscript)} scene{countScenes(filteredManuscript) !== 1 ? 's' : ''}
          </span>
          <span>
            {state.expandedNodes.size} expanded
          </span>
        </div>
      )}

      {/* Scene Assignment Widget */}
      {state.assignmentWidgetOpen && state.assignmentSceneId && contextManagerState?.currentProjectId && (
        <SceneAssignmentWidget
          isOpen={state.assignmentWidgetOpen}
          onClose={() => closeAssignmentWidget(false)}
          onAssigned={() => closeAssignmentWidget(true)}
          projectId={contextManagerState.currentProjectId}
          sceneId={state.assignmentSceneId}
          sceneName={state.assignmentSceneName || 'Scene'}
        />
      )}
    </div>
  )
}

function countScenes(nodes: ManuscriptNode[]): number {
  let count = 0
  for (const node of nodes) {
    if (node.type === 'scene') count++
    if (node.children) count += countScenes(node.children)
  }
  return count
}
