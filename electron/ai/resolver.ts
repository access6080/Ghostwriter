/**
 * Configuration Resolution Layer
 * Resolves the final Context Package and Prompt Preset for a scene
 * by applying fallback logic: Scene Override → Project Default → Error
 */

import { GhostFile, ManuscriptNode, ContextPackage, PromptPreset } from '../project/types'

/**
 * Resolved configuration for AI generation
 */
export interface ResolvedConfig {
  contextConfig: ContextPackage
  promptConfig: PromptPreset
}

/**
 * Resolve the final configuration for a scene
 * 
 * Resolution order:
 * 1. Scene-level override (contextPackageRef/promptPresetRef)
 * 2. Project-level default (configuration.defaultContextRef/defaultPromptRef)
 * 3. Throw error if not found
 * 
 * @param scene - The scene node to resolve configuration for
 * @param project - The full ghost file
 * @returns Resolved context and prompt configuration
 * @throws Error if configuration IDs cannot be resolved
 */
export function resolveSceneConfig(
  scene: ManuscriptNode,
  project: GhostFile
): ResolvedConfig {
  const { configuration } = project

  // 1. Resolve IDs (Scene Override → Project Default)
  const contextId = scene.contextPackageRef || configuration.defaultContextRef
  const promptId = scene.promptPresetRef || configuration.defaultPromptRef

  // 2. Lookup Objects
  const contextConfig = configuration.contextPackages.find((c) => c.id === contextId)
  const promptConfig = configuration.promptPresets.find((p) => p.id === promptId)

  // 3. Fallback (Safety check)
  if (!contextConfig) {
    throw new Error(
      `Context Package not found: ID "${contextId}" does not exist in project configuration. ` +
        `Available packages: ${configuration.contextPackages.map((c) => `"${c.name}" (${c.id})`).join(', ')}`
    )
  }

  if (!promptConfig) {
    throw new Error(
      `Prompt Preset not found: ID "${promptId}" does not exist in project configuration. ` +
        `Available presets: ${configuration.promptPresets.map((p) => `"${p.name}" (${p.id})`).join(', ')}`
    )
  }

  return {
    contextConfig,
    promptConfig,
  }
}

/**
 * Check if a scene has custom configuration (non-default)
 * Useful for UI badges/indicators
 */
export function hasCustomConfig(scene: ManuscriptNode, project: GhostFile): boolean {
  return (
    (scene.contextPackageRef && scene.contextPackageRef !== project.configuration.defaultContextRef) ||
    (scene.promptPresetRef && scene.promptPresetRef !== project.configuration.defaultPromptRef)
  )
}

/**
 * Get the names of the active configuration for a scene
 * Useful for UI display
 */
export function getConfigNames(scene: ManuscriptNode, project: GhostFile): {
  contextName: string
  promptName: string
  isDefault: boolean
} {
  const resolved = resolveSceneConfig(scene, project)

  return {
    contextName: resolved.contextConfig.name,
    promptName: resolved.promptConfig.name,
    isDefault: !hasCustomConfig(scene, project),
  }
}
