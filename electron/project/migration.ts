/**
 * Migration utilities for backward compatibility
 * Handles upgrading old .ghost files to new schema versions
 */

import { GhostFile, Configuration } from './types'

/**
 * Migrate a legacy GhostFile to include configuration if missing
 * This ensures old projects work with the new dynamic configuration system
 */
export function migrateToConfiguration(project: any): GhostFile {
  // If configuration already exists, no migration needed
  if (project.configuration) {
    return project as GhostFile
  }

  console.log('[Migration] Adding default configuration to legacy project')

  // Generate UUIDs for default presets
  const defaultContextId = crypto.randomUUID()
  const defaultPromptId = crypto.randomUUID()

  const defaultConfiguration: Configuration = {
    contextPackages: [
      {
        id: defaultContextId,
        name: 'Standard Continuity',
        description: 'Balanced context retrieval with full lore and state tracking',
        includeLore: true,
        includeState: true,
        lookbackLimit: 1500,
        retrievalInstruction:
          'Retrieve key character traits, current physical state, and immediate environmental details.',
      },
    ],
    promptPresets: [
      {
        id: defaultPromptId,
        name: 'Standard Prose',
        description: 'Professional narrative prose with balanced pacing',
        systemTemplate: `You are a bestselling novelist.

CONTEXT:
{{CONTEXT_BLOCK}}

TASK:
Expand the following beat into a vivid scene. Show, don't tell. Use sensory details and natural dialogue.

BEAT:
{{USER_BEAT}}`,
        temperature: 0.7,
      },
    ],
    defaultContextRef: defaultContextId,
    defaultPromptRef: defaultPromptId,
  }

  // Return migrated project with configuration
  return {
    ...project,
    configuration: defaultConfiguration,
  } as GhostFile
}

/**
 * Check if a project needs migration
 */
export function needsMigration(project: any): boolean {
  return !project.configuration
}

/**
 * Get migration details for logging/UI
 */
export function getMigrationInfo(project: any): {
  needsMigration: boolean
  changes: string[]
} {
  const changes: string[] = []

  if (!project.configuration) {
    changes.push('Adding default Context Packages and Prompt Presets')
  }

  return {
    needsMigration: changes.length > 0,
    changes,
  }
}
