/**
 * Temporal State Feature Index
 * 
 * Exports all temporal state related components and utilities.
 */

// Core state engine
export {
  getSceneState,
  getEntityState,
  hasStateOverride,
  getEntityStateChanges,
  getSceneStateChanges,
  getSceneContext,
  buildAIContextPacket,
  flattenScenes,
  diffStates,
} from './state-engine'

export type { EntityStateMap, StateChange } from './state-engine'

// UI Components
export { SceneStatePanel } from './SceneStatePanel'
export { StateOverrideEditor } from './StateOverrideEditor'
export { StateTimeline } from './StateTimeline'
