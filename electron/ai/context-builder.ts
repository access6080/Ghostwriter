/**
 * Context Builder - Gathers scene state, lore, and metadata for AI generation
 * Performance: Runs async in main process, does not block renderer
 */

import type { GhostFile, ManuscriptNode, CodexEntry, ContextPackage } from '../project/types.js'

export interface SceneContext {
  sceneId: string
  sceneName: string
  sceneOrder: number
  beat?: string
  
  // Entity states at this scene
  entityStates: Record<string, unknown>
  
  // Relevant lore from vector search
  relevantLore: Array<{
    entity: CodexEntry
    relevance: number
  }>
  
  // Preceding context (for continuity)
  previousScenes: Array<{
    id: string
    name: string
    prose: string
    wordCount: number
  }>
  
  // Metadata
  totalScenes: number
  actName?: string
  chapterName?: string
  bookName?: string
}

export interface ContextBuilderOptions {
  sceneId: string
  beat?: string
  includeFullHistory?: boolean
  maxPreviousScenes?: number
  loreSearchLimit?: number
}

/**
 * Recursively find a scene node in the manuscript tree
 */
function findSceneNode(nodes: ManuscriptNode[], sceneId: string): ManuscriptNode | null {
  for (const node of nodes) {
    if (node.id === sceneId) return node
    if (node.children.length > 0) {
      const found = findSceneNode(node.children, sceneId)
      if (found) return found
    }
  }
  return null
}

/**
 * Get all scenes in order up to (but not including) the target scene
 */
function getPreviousScenes(nodes: ManuscriptNode[], targetSceneId: string): ManuscriptNode[] {
  const allScenes: ManuscriptNode[] = []
  
  function collectScenes(node: ManuscriptNode): boolean {
    if (node.type === 'scene') {
      if (node.id === targetSceneId) {
        return true // Stop collecting
      }
      allScenes.push(node)
      return false
    }
    
    for (const child of node.children) {
      if (collectScenes(child)) {
        return true
      }
    }
    return false
  }
  
  for (const node of nodes) {
    if (collectScenes(node)) break
  }
  
  return allScenes
}

/**
 * Calculate entity states at a specific scene using temporal engine
 */
function calculateEntityStates(
  project: GhostFile,
  sceneId: string
): Record<string, unknown> {
  const states: Record<string, unknown> = {}
  
  // Get all codex entries and initialize with default states
  for (const [entityId, entry] of Object.entries(project.codex)) {
    states[entityId] = entry.defaultState ? { ...entry.defaultState } : {}
  }
  
  // Get all scenes in order up to this scene
  const previousSceneNodes = getPreviousScenes(project.manuscript, sceneId)
  
  // Apply timeline state changes in chronological order
  for (const scene of previousSceneNodes) {
    const entityOverrides = project.timeline[scene.id]
    if (entityOverrides) {
      // Apply this scene's state changes
      for (const [entityId, stateChanges] of Object.entries(entityOverrides)) {
        if (states[entityId]) {
          states[entityId] = {
            ...(states[entityId] as Record<string, unknown>),
            ...(stateChanges as Record<string, unknown>),
          }
        }
      }
    }
  }
  
  return states
}

/**
 * Get hierarchical context (book > act > chapter names)
 */
function getHierarchicalContext(
  nodes: ManuscriptNode[],
  sceneId: string,
  context: { book?: string; act?: string; chapter?: string } = {}
): { book?: string; act?: string; chapter?: string } | null {
  for (const node of nodes) {
    if (node.id === sceneId) {
      return context
    }
    
    const newContext = { ...context }
    if (node.type === 'book') newContext.book = node.title
    if (node.type === 'act') newContext.act = node.title
    if (node.type === 'chapter') newContext.chapter = node.title
    
    if (node.children.length > 0) {
      const found = getHierarchicalContext(node.children, sceneId, newContext)
      if (found) return found
    }
  }
  return null
}

/**
 * Build comprehensive context for AI generation
 * This function is designed to be called from the main process
 * and does not perform any blocking operations
 * 
 * @param project - The ghost file project
 * @param options - Builder options
 * @param contextPackage - Context package with retrieval settings (NEW)
 * @param relevantLore - Pre-searched lore entries
 * @returns Scene context or null if scene not found
 */
export async function buildSceneContext(
  project: GhostFile,
  options: ContextBuilderOptions,
  contextPackage: ContextPackage,
  relevantLore: Array<{ entity: CodexEntry; relevance: number }> = []
): Promise<SceneContext | null> {
  const { sceneId, beat } = options
  
  // Use lookbackLimit from context package
  const maxPreviousScenes = Math.floor(contextPackage.lookbackLimit / 500) // Rough estimate: 500 words per scene
  
  // Find the scene node
  const sceneNode = findSceneNode(project.manuscript, sceneId)
  if (!sceneNode || sceneNode.type !== 'scene') {
    return null
  }
  
  // Get hierarchical context
  const hierarchy = getHierarchicalContext(project.manuscript, sceneId) || {}
  
  // Calculate entity states only if context package includes state
  const entityStates = contextPackage.includeState 
    ? calculateEntityStates(project, sceneId)
    : {}
  
  // Get previous scenes for continuity
  const previousSceneNodes = getPreviousScenes(project.manuscript, sceneId)
  const recentScenes = previousSceneNodes.slice(-maxPreviousScenes)
  
  const previousScenes = recentScenes.map((scene) => ({
    id: scene.id,
    name: scene.title,
    prose: scene.prose || '',
    wordCount: scene.wordCount || 0,
  }))
  
  // Count total scenes
  let totalScenes = 0
  function countScenes(node: ManuscriptNode): void {
    if (node.type === 'scene') totalScenes++
    node.children.forEach(countScenes)
  }
  project.manuscript.forEach(countScenes)
  
  // Get scene order
  const sceneOrder = previousSceneNodes.length + 1
  
  // Filter relevant lore based on context package settings
  const filteredLore = contextPackage.includeLore ? relevantLore : []
  
  return {
    sceneId,
    sceneName: sceneNode.title,
    sceneOrder,
    beat: beat || sceneNode.beat,
    entityStates,
    relevantLore: filteredLore,
    previousScenes,
    totalScenes,
    bookName: hierarchy.book,
    actName: hierarchy.act,
    chapterName: hierarchy.chapter,
  }
}

/**
 * Format context into a prompt for the AI
 */
export function formatContextAsPrompt(context: SceneContext): string {
  let prompt = `You are a creative writing assistant helping to write a scene.\n\n`
  
  // Hierarchical context
  if (context.bookName) prompt += `Book: ${context.bookName}\n`
  if (context.actName) prompt += `Act: ${context.actName}\n`
  if (context.chapterName) prompt += `Chapter: ${context.chapterName}\n`
  prompt += `Scene: ${context.sceneName} (Scene ${context.sceneOrder} of ${context.totalScenes})\n\n`
  
  // Beat/synopsis
  if (context.beat) {
    prompt += `Scene Synopsis:\n${context.beat}\n\n`
  }
  
  // Entity states
  if (Object.keys(context.entityStates).length > 0) {
    prompt += `Current Entity States:\n`
    for (const [entityId, state] of Object.entries(context.entityStates)) {
      prompt += `- ${entityId}: ${JSON.stringify(state)}\n`
    }
    prompt += `\n`
  }
  
  // Relevant lore
  if (context.relevantLore.length > 0) {
    prompt += `Relevant Lore:\n`
    for (const { entity } of context.relevantLore) {
      prompt += `- ${entity.name} (${entity.type}): ${entity.description}\n`
    }
    prompt += `\n`
  }
  
  // Previous scenes for continuity
  if (context.previousScenes.length > 0) {
    prompt += `Previous Scene Context:\n`
    for (const scene of context.previousScenes) {
      const preview = scene.prose.substring(0, 200).replace(/<[^>]*>/g, '')
      prompt += `"${scene.name}": ${preview}...\n`
    }
    prompt += `\n`
  }
  
  prompt += `Now write compelling prose for this scene. Be creative, vivid, and respect the established lore and character states.`
  
  return prompt
}
