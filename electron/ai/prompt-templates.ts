/**
 * Prompt Template System
 * Manages reusable prompt templates with variable placeholders
 */

import type { CodexEntry } from '../project/types.js'

export type TemplateVariable = 
  | 'scene_name'
  | 'scene_beat'
  | 'scene_hierarchy'
  | 'entity_states'
  | 'previous_scenes'
  | 'relevant_lore'
  | 'act_name'
  | 'chapter_name'
  | 'book_name'
  | 'user_notes'

export interface PromptTemplate {
  id: string
  name: string
  description?: string
  category: 'generation' | 'rewrite' | 'analysis' | 'custom'
  template: string
  variables: TemplateVariable[]
  defaultValues?: Record<string, string>
  createdAt: string
  updatedAt: string
  isBuiltIn: boolean
}

export interface TemplateContext {
  scene_name?: string
  scene_beat?: string
  scene_hierarchy?: string
  entity_states?: Record<string, unknown>
  previous_scenes?: Array<{
    id: string
    name: string
    prose: string
    wordCount: number
  }>
  relevant_lore?: Array<{
    entity: CodexEntry
    relevance: number
  }>
  act_name?: string
  chapter_name?: string
  book_name?: string
  user_notes?: string
}

/**
 * Built-in template definitions
 */
export const BUILT_IN_TEMPLATES: PromptTemplate[] = [
  {
    id: 'prose-generation-default',
    name: 'Prose Generation (Default)',
    description: 'Standard template for generating scene prose with full context',
    category: 'generation',
    template: `You are a creative writing assistant helping to write a scene.

{{#if book_name}}
Book: {{book_name}}
{{/if}}
{{#if act_name}}
Act: {{act_name}}
{{/if}}
{{#if chapter_name}}
Chapter: {{chapter_name}}
{{/if}}

Scene: {{scene_name}}
{{#if scene_hierarchy}}
Location in Story: {{scene_hierarchy}}
{{/if}}

{{#if scene_beat}}
Beat/Summary: {{scene_beat}}
{{/if}}

{{#if entity_states}}
## Character & Entity States
{{#each entity_states}}
- {{@key}}: {{this}}
{{/each}}
{{/if}}

{{#if relevant_lore}}
## Relevant Lore
{{#each relevant_lore}}
### {{this.entity.title}}
{{this.entity.description}}
{{/each}}
{{/if}}

{{#if previous_scenes}}
## Previous Context
{{#each previous_scenes}}
### {{this.name}}
{{this.prose}}
{{/each}}
{{/if}}

{{#if user_notes}}
## Additional Notes
{{user_notes}}
{{/if}}

Write compelling prose for this scene that:
- Maintains continuity with previous scenes
- Reflects the current entity states
- Incorporates relevant lore naturally
- Matches the beat/summary provided
- Uses vivid, engaging language appropriate to the genre`,
    variables: ['scene_name', 'scene_beat', 'scene_hierarchy', 'entity_states', 'previous_scenes', 'relevant_lore', 'act_name', 'chapter_name', 'book_name', 'user_notes'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isBuiltIn: true,
  },
  {
    id: 'prose-rewrite-dialogue',
    name: 'Rewrite - Enhance Dialogue',
    description: 'Focuses on improving dialogue naturalness and character voice',
    category: 'rewrite',
    template: `Rewrite the following scene, focusing on making the dialogue more natural and distinctive to each character.

Scene: {{scene_name}}

{{#if entity_states}}
## Character States
{{#each entity_states}}
- {{@key}}: {{this}}
{{/each}}
{{/if}}

{{#if relevant_lore}}
## Character Backgrounds
{{#each relevant_lore}}
### {{this.entity.title}}
{{this.entity.description}}
{{/each}}
{{/if}}

Keep the same plot beats but enhance:
- Character voice distinction
- Natural speech patterns
- Subtext and tension in conversations
- Showing emotion through dialogue tags and action`,
    variables: ['scene_name', 'entity_states', 'relevant_lore'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isBuiltIn: true,
  },
  {
    id: 'prose-rewrite-pacing',
    name: 'Rewrite - Adjust Pacing',
    description: 'Speeds up or slows down scene pacing',
    category: 'rewrite',
    template: `Rewrite the following scene to adjust its pacing.

Scene: {{scene_name}}
Beat: {{scene_beat}}

{{#if user_notes}}
Pacing Notes: {{user_notes}}
{{/if}}

Focus on:
- Sentence length variation
- Action vs. description balance
- Time compression/expansion
- Reader engagement rhythm`,
    variables: ['scene_name', 'scene_beat', 'user_notes'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isBuiltIn: true,
  },
  {
    id: 'analysis-state-changes',
    name: 'Analyze State Changes',
    description: 'Identifies character and entity state changes in prose',
    category: 'analysis',
    template: `Analyze the following scene and identify all character and entity state changes.

Scene: {{scene_name}}

{{#if entity_states}}
## Starting States
{{#each entity_states}}
- {{@key}}: {{this}}
{{/each}}
{{/if}}

For each entity, identify:
1. Physical state changes (location, condition, possessions)
2. Emotional state changes
3. Relationship changes
4. Knowledge gained or lost

Format your response as structured data that can be used to update the timeline.`,
    variables: ['scene_name', 'entity_states'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isBuiltIn: true,
  },
]

/**
 * Compile a template with context using simple Handlebars-like syntax
 */
export function compileTemplate(template: string, context: TemplateContext): string {
  let compiled = template

  // Handle {{#if variable}} ... {{/if}} blocks
  compiled = compiled.replace(/\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, variable, content) => {
    const value = context[variable as keyof TemplateContext]
    if (!value || (Array.isArray(value) && value.length === 0) || (typeof value === 'object' && Object.keys(value).length === 0)) {
      return ''
    }
    return content
  })

  // Handle {{#each array}} ... {{/each}} blocks
  compiled = compiled.replace(/\{\{#each (\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (match, variable, content) => {
    const value = context[variable as keyof TemplateContext]
    if (!Array.isArray(value)) return ''

    return value.map((item, index) => {
      let itemContent = content
      // Replace {{this.property}} with actual values
      itemContent = itemContent.replace(/\{\{this\.(\w+)\}\}/g, (_, prop) => {
        return String(item[prop] ?? '')
      })
      // Replace {{@key}} with object key (for entity_states)
      if (typeof item === 'object' && 'key' in item) {
        itemContent = itemContent.replace(/\{\{@key\}\}/g, String(item.key))
      }
      // Replace {{this}} with the item itself
      itemContent = itemContent.replace(/\{\{this\}\}/g, String(item))
      return itemContent
    }).join('\n')
  })

  // Handle simple {{variable}} replacements
  compiled = compiled.replace(/\{\{(\w+)\}\}/g, (match, variable) => {
    const value = context[variable as keyof TemplateContext]
    if (value === undefined || value === null) return ''
    if (typeof value === 'object') return JSON.stringify(value, null, 2)
    return String(value)
  })

  return compiled
}

/**
 * Extract variables from a template string
 */
export function extractVariables(template: string): TemplateVariable[] {
  const variables = new Set<string>()
  const regex = /\{\{#?(\w+)\}\}/g
  let match

  while ((match = regex.exec(template)) !== null) {
    const variable = match[1]
    if (variable !== 'if' && variable !== 'each' && variable !== 'this') {
      variables.add(variable)
    }
  }

  return Array.from(variables) as TemplateVariable[]
}

/**
 * Validate a template has required variables
 */
export function validateTemplate(template: PromptTemplate): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!template.name || template.name.trim().length === 0) {
    errors.push('Template name is required')
  }

  if (!template.template || template.template.trim().length === 0) {
    errors.push('Template content is required')
  }

  const extractedVars = extractVariables(template.template)
  const missingVars = template.variables.filter(v => !extractedVars.includes(v))
  
  if (missingVars.length > 0) {
    errors.push(`Template declares variables not used in template: ${missingVars.join(', ')}`)
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

/**
 * Get template by ID
 */
export function getTemplate(id: string, customTemplates: PromptTemplate[] = []): PromptTemplate | null {
  return [...BUILT_IN_TEMPLATES, ...customTemplates].find(t => t.id === id) || null
}

/**
 * Get all templates by category
 */
export function getTemplatesByCategory(category: PromptTemplate['category'], customTemplates: PromptTemplate[] = []): PromptTemplate[] {
  return [...BUILT_IN_TEMPLATES, ...customTemplates].filter(t => t.category === category)
}
