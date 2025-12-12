import { z } from 'zod'

// =============================================================================
// PRIMITIVES & ENUMS
// =============================================================================

/**
 * Entity types for the Codex system
 * Represents the different kinds of world-building elements
 */
export const EntityTypeSchema = z.enum(['character', 'location', 'item', 'lore'])
export type EntityType = z.infer<typeof EntityTypeSchema>

/**
 * Manuscript node types (hierarchical structure)
 * Book -> Act -> Chapter -> Scene
 */
export const NodeTypeSchema = z.enum(['book', 'act', 'chapter', 'scene'])
export type NodeType = z.infer<typeof NodeTypeSchema>

/**
 * Entity state represents the dynamic properties of an entity at a specific point
 * in time. This is a flexible key-value store.
 * 
 * Examples:
 * - Character: { health: "injured", location: "kitchen", inventory: ["sword"] }
 * - Location: { accessibility: "locked", lighting: "dark" }
 */
export const EntityStateSchema = z.record(z.string(), z.any())
export type EntityState = z.infer<typeof EntityStateSchema>

// =============================================================================
// CONFIGURATION (Context Packages & Prompt Presets)
// =============================================================================

/**
 * Context Package - Defines WHAT data the AI retrieves
 * Controls data filtering and retrieval behavior for AI generation
 */
export const ContextPackageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Name required'),
  description: z.string().optional(),
  
  // Retrieval switches
  includeLore: z.boolean().default(true),      // Search vector DB?
  includeState: z.boolean().default(true),     // Check timeline state?
  lookbackLimit: z.number().default(2000),     // How many words of previous prose?
  
  // Gemini instruction for context filtering
  // e.g. "Focus on tactical positioning and weapon status. Ignore political lore."
  retrievalInstruction: z.string().default('Identify all relevant lore and state.'),
})
export type ContextPackage = z.infer<typeof ContextPackageSchema>

/**
 * Prompt Preset - Defines HOW the AI writes
 * Controls writing style, tone, and generation parameters
 */
export const PromptPresetSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Name required'),
  description: z.string().optional(),
  
  // The template with variables
  // e.g. "Write in {{STYLE}}. Context: {{CONTEXT_BLOCK}}..."
  systemTemplate: z.string(),
  
  // LLM parameters
  temperature: z.number().min(0).max(2).default(0.7),
  modelOverride: z.string().optional(), // 'gpt-4', 'claude-3-sonnet', or null (use app default)
})
export type PromptPreset = z.infer<typeof PromptPresetSchema>

/**
 * Configuration container for project-wide AI settings
 */
export const ConfigurationSchema = z.object({
  // Definitions
  contextPackages: z.array(ContextPackageSchema),
  promptPresets: z.array(PromptPresetSchema),
  
  // Project-level defaults
  defaultContextRef: z.string().uuid(),
  defaultPromptRef: z.string().uuid(),
})
export type Configuration = z.infer<typeof ConfigurationSchema>

// =============================================================================
// CODEX (Static World-Building Elements)
// =============================================================================

/**
 * Codex Entry - Represents a static world-building element
 * Each entry has a default state that can be overridden per scene via Timeline
 */
export const CodexEntrySchema = z.object({
  id: z.string().uuid(),
  type: EntityTypeSchema,
  name: z.string().min(1, 'Name cannot be empty'),
  description: z.string(), // Used for vector embedding
  aliases: z.array(z.string()).default([]),
  defaultState: EntityStateSchema.default({}),
  imagePath: z.string().optional(), // Relative path to /assets folder
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type CodexEntry = z.infer<typeof CodexEntrySchema>

/**
 * Codex collection - Map of entity UUID -> CodexEntry
 */
export const CodexSchema = z.record(z.string().uuid(), CodexEntrySchema)
export type Codex = z.infer<typeof CodexSchema>

// =============================================================================
// TIMELINE (Dynamic State Management)
// =============================================================================

/**
 * Timeline tracks state changes across scenes
 * Structure: { [sceneId]: { [entityId]: stateOverrides } }
 * 
 * Example:
 * {
 *   "scene-uuid-1": {
 *     "character-uuid-1": { health: "injured", hasWeapon: false }
 *   }
 * }
 */
export const TimelineSchema = z.record(
  z.string().uuid(), // Scene ID
  z.record(z.string().uuid(), EntityStateSchema) // Entity ID -> State overrides
)
export type Timeline = z.infer<typeof TimelineSchema>

// =============================================================================
// MANUSCRIPT (Hierarchical Document Structure)
// =============================================================================

/**
 * Manuscript Node - Recursive tree structure
 * Only 'scene' nodes contain actual prose and beats
 */
export const ManuscriptNodeSchema: z.ZodType<ManuscriptNode> = z.lazy(() =>
  z.object({
    id: z.string().uuid(),
    type: NodeTypeSchema,
    title: z.string().min(1, 'Title cannot be empty'),
    
    // Scene-specific fields
    beat: z.string().optional(), // Story beat/summary for this scene
    prose: z.string().optional(), // Actual prose content (HTML or Markdown)
    contextRefs: z.array(z.string().uuid()).default([]), // Auto-detected entity IDs
    wordCount: z.number().int().nonnegative().default(0),
    
    // AI generation guidance fields
    description: z.string().optional(), // Scene/Chapter/Act description for AI generation
    metadata: z.record(z.string(), z.string()).optional(), // Book-level metadata (style guide, summary, etc.)
    
    // Configuration overrides (scene-level)
    contextPackageRef: z.string().uuid().optional(), // Override context package (null = inherit from project)
    promptPresetRef: z.string().uuid().optional(),   // Override prompt preset (null = inherit from project)
    
    // Hierarchical structure
    children: z.array(ManuscriptNodeSchema).default([]),
    
    // Metadata
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    
    // Editor state (not persisted, runtime only)
    isExpanded: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
)

export interface ManuscriptNode {
  id: string
  type: NodeType
  title: string
  beat?: string
  prose?: string
  contextRefs?: string[]
  wordCount?: number
  description?: string // AI generation guidance for scenes/chapters/acts
  metadata?: Record<string, string> // Book-level metadata (style guide, etc.)
  contextPackageRef?: string // Scene-level context package override
  promptPresetRef?: string   // Scene-level prompt preset override
  children: ManuscriptNode[]
  createdAt: string
  updatedAt: string
  isExpanded?: boolean
  isActive?: boolean
}

// =============================================================================
// PROJECT MANIFEST
// =============================================================================

/**
 * Project metadata and versioning information
 */
export const ManifestSchema = z.object({
  version: z.literal('1.0.0'),
  title: z.string().min(1, 'Project title required'),
  author: z.string().min(1, 'Author name required'),
  createdAt: z.string().datetime(),
  lastSavedAt: z.string().datetime(),
  wordCount: z.number().int().nonnegative().default(0), // Total project word count
  sceneCount: z.number().int().nonnegative().default(0),
})
export type Manifest = z.infer<typeof ManifestSchema>

// =============================================================================
// GHOST FILE (Root Data Structure)
// =============================================================================

/**
 * Complete .ghost file schema
 * This is the single source of truth for the entire project
 */
export const GhostFileSchema = z.object({
  manifest: ManifestSchema,
  codex: CodexSchema,
  timeline: TimelineSchema,
  manuscript: z.array(ManuscriptNodeSchema),
  configuration: ConfigurationSchema,
})
export type GhostFile = z.infer<typeof GhostFileSchema>

// =============================================================================
// IPC CHANNEL TYPES
// =============================================================================

/**
 * Type-safe IPC channel definitions
 * These ensure type safety between main and renderer processes
 */
export interface IPCChannels {
  // Project operations
  'project:create': {
    input: { title: string; author: string }
    output: GhostFile
  }
  'project:open': {
    input: { filePath: string }
    output: GhostFile
  }
  'project:save': {
    input: { filePath: string; data: GhostFile }
    output: { success: boolean; savedAt: string }
  }
  'project:validate': {
    input: { data: unknown }
    output: { valid: boolean; errors?: string[] }
  }
  'project:export': {
    input: { format: 'markdown' | 'docx' | 'pdf' | 'fountain'; options?: Record<string, any> }
    output: { success: boolean; filePath: string }
  }

  // File operations
  'file:create': {
    input: { path: string; content: string }
    output: string
  }
  'file:write': {
    input: { path: string; content: string }
    output: string
  }
  'file:delete': {
    input: { path: string }
    output: string
  }
  'file:read': {
    input: { path: string }
    output: string
  }

  // Asset operations
  'assets:copy-image': {
    input: { sourcePath: string; projectPath: string }
    output: { relativePath: string; absolutePath: string }
  }

  // AI operations
  'ai:generate-prose': {
    input: { sceneId: string; beat: string; context: Record<string, any> }
    output: { success: boolean }
  }
  'ai:search-lore': {
    input: { query: string; limit: number }
    output: Array<{ id: string; name: string; similarity: number }>
  }
  'ai:set-api-key': {
    input: { provider: 'openai' | 'anthropic' | 'google'; key: string }
    output: { success: boolean }
  }
  'ai:get-settings': {
    input: void
    output: Record<string, any>
  }

  // Vector DB operations
  'vector:index': {
    input: { projectId: string }
    output: { success: boolean; indexed: number }
  }
  'vector:search': {
    input: { query: string; limit: number }
    output: Array<{ id: string; score: number; content: string }>
  }
}

/**
 * Extract input type for an IPC channel
 */
export type IPCInput<T extends keyof IPCChannels> = IPCChannels[T]['input']

/**
 * Extract output type for an IPC channel
 */
export type IPCOutput<T extends keyof IPCChannels> = IPCChannels[T]['output']

// =============================================================================
// HELPER TYPES
// =============================================================================

/**
 * Entity state map for a specific scene
 * Used by the Temporal State Engine
 */
export type EntityStateMap = Record<string, EntityState>

/**
 * Search result for vector/semantic search
 */
export interface SearchResult {
  id: string
  type: EntityType
  name: string
  description: string
  similarity: number
}

/**
 * AI generation context packet
 * Passed to the LangGraph workflow
 */
export interface ContextPacket {
  sceneId: string
  beat: string
  sceneState: EntityStateMap
  loreResults: SearchResult[]
  previousProse?: string
}

/**
 * Project metadata for UI display
 */
export interface ProjectMetadata {
  filePath: string
  title: string
  author: string
  wordCount: number
  sceneCount: number
  lastSavedAt: string
  isDirty: boolean
}

// =============================================================================
// VALIDATION HELPERS
// =============================================================================

/**
 * Validates a GhostFile object
 * @param data - Unknown data to validate
 * @returns Validated GhostFile or throws ZodError
 */
export function validateGhostFile(data: unknown): GhostFile {
  return GhostFileSchema.parse(data)
}

/**
 * Safe validation that returns errors instead of throwing
 * @param data - Unknown data to validate
 * @returns Success result or error details
 */
export function safeValidateGhostFile(data: unknown): 
  | { success: true; data: GhostFile }
  | { success: false; errors: string[] } {
  const result = GhostFileSchema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return {
    success: false,
    errors: result.error.issues.map((e) => `${e.path.join('.')}: ${e.message}`)
  }
}

/**
 * Creates an empty project with default structure
 * @param title - Project title
 * @param author - Author name
 * @returns Valid GhostFile object
 */
export function createEmptyProject(title: string, author: string): GhostFile {
  const now = new Date().toISOString()
  
  // Generate UUIDs for default presets
  const defaultContextId = crypto.randomUUID()
  const defaultPromptId = crypto.randomUUID()
  
  return {
    manifest: {
      version: '1.0.0',
      title,
      author,
      createdAt: now,
      lastSavedAt: now,
      wordCount: 0,
      sceneCount: 0,
    },
    codex: {},
    timeline: {},
    manuscript: [],
    configuration: {
      contextPackages: [
        {
          id: defaultContextId,
          name: 'Standard Continuity',
          description: 'Balanced context retrieval with full lore and state tracking',
          includeLore: true,
          includeState: true,
          lookbackLimit: 1500,
          retrievalInstruction: 'Retrieve key character traits, current physical state, and immediate environmental details.',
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
    },
  }
}

/**
 * Type guard to check if a node is a scene
 */
export function isSceneNode(node: ManuscriptNode): boolean {
  return node.type === 'scene'
}

/**
 * Type guard to check if a node can have children
 */
export function canHaveChildren(nodeType: NodeType): boolean {
  return nodeType !== 'scene'
}

/**
 * Get all scene nodes from a manuscript tree (flattened)
 */
export function getAllScenes(nodes: ManuscriptNode[]): ManuscriptNode[] {
  const scenes: ManuscriptNode[] = []
  
  function traverse(node: ManuscriptNode) {
    if (isSceneNode(node)) {
      scenes.push(node)
    }
    node.children.forEach(traverse)
  }
  
  nodes.forEach(traverse)
  return scenes
}

/**
 * Calculate total word count from manuscript
 */
export function calculateWordCount(nodes: ManuscriptNode[]): number {
  return getAllScenes(nodes).reduce((total, scene) => {
    return total + (scene.wordCount || 0)
  }, 0)
}

/**
 * Find a node by ID in the manuscript tree
 */
export function findNodeById(
  nodes: ManuscriptNode[],
  id: string
): ManuscriptNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = findNodeById(node.children, id)
    if (found) return found
  }
  return null
}
