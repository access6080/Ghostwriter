/**
 * Temporal State Engine
 * 
 * Core logic for resolving entity states at any point in the manuscript.
 * This is the backbone of the "Split-Brain AI" architecture - providing
 * precise state information to the AI rather than relying solely on fuzzy
 * vector search.
 * 
 * State Resolution Strategy:
 * 1. Start with entity's defaultState from Codex
 * 2. Apply scene-specific overrides from Timeline
 * 3. Result is the "current truth" for that entity at that scene
 */

import type { GhostFile, EntityState, ManuscriptNode, CodexEntry } from '../../../electron/project/types'

/**
 * Map of entity ID -> resolved state at a specific scene
 */
export type EntityStateMap = Record<string, EntityState>

/**
 * State change info for timeline visualization
 */
export interface StateChange {
  sceneId: string
  sceneTitle: string
  entityId: string
  entityName: string
  changedKeys: string[]
  newValues: Record<string, unknown>
}

/**
 * Flattened scene info for ordered traversal
 */
interface FlatScene {
  id: string
  title: string
  path: string[] // ["Book 1", "Act 1", "Chapter 1"]
  index: number
}

/**
 * Flatten manuscript tree to get ordered list of scenes
 */
export function flattenScenes(nodes: ManuscriptNode[], path: string[] = []): FlatScene[] {
  const scenes: FlatScene[] = []
  let index = 0

  function traverse(nodes: ManuscriptNode[], currentPath: string[]) {
    for (const node of nodes) {
      const nodePath = [...currentPath, node.title]
      
      if (node.type === 'scene') {
        scenes.push({
          id: node.id,
          title: node.title,
          path: currentPath,
          index: index++,
        })
      }
      
      if (node.children.length > 0) {
        traverse(node.children, nodePath)
      }
    }
  }

  traverse(nodes, path)
  return scenes
}

/**
 * Get the resolved state for all entities at a specific scene
 * 
 * @param sceneId - The scene to calculate state for
 * @param data - The full GhostFile project data
 * @returns Map of entityId -> resolved state
 */
export function getSceneState(sceneId: string, data: GhostFile): EntityStateMap {
  const states: EntityStateMap = {}

  for (const [entityId, entry] of Object.entries(data.codex)) {
    const baseState = entry.defaultState || {}
    const override = data.timeline[sceneId]?.[entityId] || {}
    
    // Shallow merge - override wins
    states[entityId] = { ...baseState, ...override }
  }

  return states
}

/**
 * Get the resolved state for a single entity at a specific scene
 * 
 * @param sceneId - The scene to calculate state for
 * @param entityId - The entity to get state for
 * @param data - The full GhostFile project data
 * @returns The resolved entity state
 */
export function getEntityState(
  sceneId: string,
  entityId: string,
  data: GhostFile
): EntityState {
  const entry = data.codex[entityId]
  if (!entry) return {}

  const baseState = entry.defaultState || {}
  const override = data.timeline[sceneId]?.[entityId] || {}

  return { ...baseState, ...override }
}

/**
 * Check if an entity has any state overrides at a specific scene
 */
export function hasStateOverride(
  sceneId: string,
  entityId: string,
  data: GhostFile
): boolean {
  return Boolean(data.timeline[sceneId]?.[entityId])
}

/**
 * Get all scenes where an entity's state changes
 * Useful for timeline visualization
 */
export function getEntityStateChanges(
  entityId: string,
  data: GhostFile
): StateChange[] {
  const changes: StateChange[] = []
  const scenes = flattenScenes(data.manuscript)
  const entry = data.codex[entityId]

  if (!entry) return []

  for (const scene of scenes) {
    const override = data.timeline[scene.id]?.[entityId]
    if (override && Object.keys(override).length > 0) {
      changes.push({
        sceneId: scene.id,
        sceneTitle: scene.title,
        entityId,
        entityName: entry.name,
        changedKeys: Object.keys(override),
        newValues: override,
      })
    }
  }

  return changes
}

/**
 * Get all state changes across all entities for a specific scene
 */
export function getSceneStateChanges(sceneId: string, data: GhostFile): StateChange[] {
  const changes: StateChange[] = []
  const sceneOverrides = data.timeline[sceneId]

  if (!sceneOverrides) return []

  for (const [entityId, override] of Object.entries(sceneOverrides)) {
    const entry = data.codex[entityId]
    if (!entry) continue

    changes.push({
      sceneId,
      sceneTitle: '', // Not needed for this use case
      entityId,
      entityName: entry.name,
      changedKeys: Object.keys(override),
      newValues: override,
    })
  }

  return changes
}

/**
 * Get entities that are referenced in a scene (via contextRefs)
 * along with their current state
 */
export function getSceneContext(sceneId: string, data: GhostFile): {
  entity: CodexEntry
  state: EntityState
  hasOverride: boolean
}[] {
  const scenes = flattenScenes(data.manuscript)
  const scene = scenes.find(s => s.id === sceneId)
  
  if (!scene) return []

  // Find the actual scene node to get contextRefs
  const findNode = (nodes: ManuscriptNode[]): ManuscriptNode | null => {
    for (const node of nodes) {
      if (node.id === sceneId) return node
      const found = findNode(node.children)
      if (found) return found
    }
    return null
  }

  const sceneNode = findNode(data.manuscript)
  const contextRefs = sceneNode?.contextRefs || []

  return contextRefs.map(entityId => {
    const entity = data.codex[entityId]
    if (!entity) return null
    
    return {
      entity,
      state: getEntityState(sceneId, entityId, data),
      hasOverride: hasStateOverride(sceneId, entityId, data),
    }
  }).filter((item): item is NonNullable<typeof item> => item !== null)
}

/**
 * Build a context packet for AI generation
 * This is the key function for Phase 10 (LangGraph Orchestration)
 */
export function buildAIContextPacket(sceneId: string, data: GhostFile): {
  scene: {
    id: string
    title: string
    beat?: string
    path: string[]
  }
  entityStates: EntityStateMap
  referencedEntities: {
    id: string
    name: string
    type: string
    description: string
    currentState: EntityState
  }[]
} {
  const scenes = flattenScenes(data.manuscript)
  const sceneInfo = scenes.find(s => s.id === sceneId)
  
  // Find scene node
  const findNode = (nodes: ManuscriptNode[]): ManuscriptNode | null => {
    for (const node of nodes) {
      if (node.id === sceneId) return node
      const found = findNode(node.children)
      if (found) return found
    }
    return null
  }

  const sceneNode = findNode(data.manuscript)
  const contextRefs = sceneNode?.contextRefs || []
  const entityStates = getSceneState(sceneId, data)

  const referencedEntities = contextRefs.map(entityId => {
    const entity = data.codex[entityId]
    if (!entity) return null

    return {
      id: entity.id,
      name: entity.name,
      type: entity.type,
      description: entity.description,
      currentState: entityStates[entityId] || {},
    }
  }).filter((item): item is NonNullable<typeof item> => item !== null)

  return {
    scene: {
      id: sceneId,
      title: sceneInfo?.title || sceneNode?.title || 'Unknown',
      beat: sceneNode?.beat,
      path: sceneInfo?.path || [],
    },
    entityStates,
    referencedEntities,
  }
}

/**
 * Diff two states to see what changed
 */
export function diffStates(
  baseState: EntityState,
  newState: EntityState
): { added: string[]; changed: string[]; removed: string[] } {
  const baseKeys = new Set(Object.keys(baseState))
  const newKeys = new Set(Object.keys(newState))

  const added: string[] = []
  const changed: string[] = []
  const removed: string[] = []

  for (const key of newKeys) {
    if (!baseKeys.has(key)) {
      added.push(key)
    } else if (JSON.stringify(baseState[key]) !== JSON.stringify(newState[key])) {
      changed.push(key)
    }
  }

  for (const key of baseKeys) {
    if (!newKeys.has(key)) {
      removed.push(key)
    }
  }

  return { added, changed, removed }
}
