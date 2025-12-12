Feature Spec: Dynamic Context & Prompt Engine
1. Overview
Currently, the system uses hardcoded prompts and retrieval logic. This feature moves that logic into the .ghost file, allowing users to create reusable Context Packages (Data Filters) and Prompt Presets (Style Guides).

Goal: Enable "Scene-Specific" AI behavior (e.g., "Fight Mode" vs. "Dream Mode").

Scope: 1. Update Data Schema. 2. Build "Configuration Manager" UI. 3. Build "Scene Assignment" UI. 4. Refactor AI Pipeline to use dynamic inputs.

2. Schema Extensions (src/types/ghost-file.ts)
We must extend the Zod schema to support the new definitions and assignments.

A. New Definitions
Add these schemas to your types file.

TypeScript

import { z } from 'zod';

// --- CONTEXT PACKAGE (The "Lens") ---
// Defines WHAT data the AI retrieves.
export const ContextPackageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Name required"),
  description: z.string().optional(),
  
  // Retrieval Switches
  includeLore: z.boolean().default(true),      // Search Vector DB?
  includeState: z.boolean().default(true),     // Check Timeline State?
  lookbackLimit: z.number().default(2000),     // How many words of previous prose?
  
  // Gemini Instruction
  // e.g. "Focus on tactical positioning and weapon status. Ignore political lore."
  retrievalInstruction: z.string().default("Identify all relevant lore and state."),
});

// --- PROMPT PRESET (The "Voice") ---
// Defines HOW the AI writes.
export const PromptPresetSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Name required"),
  description: z.string().optional(),
  
  // The Template with Variables
  // e.g. "Write in {{STYLE}}. Context: {{CONTEXT_BLOCK}}..."
  systemTemplate: z.string(),
  
  // LLM Parameters
  temperature: z.number().min(0).max(2).default(0.7),
  modelOverride: z.string().optional(), // 'gpt-5.1', 'claude-3-sonnet', or null (use app default)
});

export type ContextPackage = z.infer<typeof ContextPackageSchema>;
export type PromptPreset = z.infer<typeof PromptPresetSchema>;
B. Root & Node Updates
Update the existing GhostFile and NodeSchema.

TypeScript

// Update NodeSchema (The Scene)
export const NodeSchema = z.object({
  // ... existing fields ...
  
  // NEW: Configuration Overrides (Nullable = Inherit from Project)
  contextPackageRef: z.string().uuid().optional(),
  promptPresetRef: z.string().uuid().optional(),
});

// Update GhostFileSchema (The Root)
export const GhostFileSchema = z.object({
  // ... existing fields ...
  
  // NEW: Configuration Container
  configuration: z.object({
    // Definitions
    contextPackages: z.array(ContextPackageSchema),
    promptPresets: z.array(PromptPresetSchema),
    
    // Project-Level Defaults
    defaultContextRef: z.string().uuid(),
    defaultPromptRef: z.string().uuid(),
  }),
});
3. UI/UX Implementation
Component A: The Configuration Manager
Location: Main Menu > Project Settings > "AI Config" Tab.

Design: Two-column layout (Split View).

Left Column (Library): List of Presets.

Section 1: Context Packages (Default, Action, Deep Lore).

Section 2: Prompt Presets (Default, Noir, Romance).

Action: "Create New", "Duplicate", "Delete".

Right Column (Editor): Form for the selected item.

Prompt Editor: Should include a "Variables Guide" showing {{CONTEXT}}, {{BEAT}}, etc.

Context Editor: Toggles for "Include Lore/State" and a Textarea for "Retrieval Instructions".

Component B: The Scene Assignment Widget
Location: The "Beat Card" in the Left Sidebar.

Behavior:

Add a "Gear" or "Sliders" icon to each Beat Card.

On click, open a Popover (Shadcn/UI).

Dropdown 1: "Context: [Project Default] v"

Dropdown 2: "Prompt: [Project Default] v"

Visual Feedback: If a scene has a specific assignment (non-default), show a small colored badge on the card (e.g., "⚡ Action Mode").

4. Architecture & Logic (The "Resolution" Layer)
Before the AI pipeline runs, we must resolve the final configuration. Create a new utility helper.

src/renderer/features/ghostwriter-ai/resolver.ts
TypeScript

interface ResolvedConfig {
  contextConfig: ContextPackage;
  promptConfig: PromptPreset;
}

export function resolveSceneConfig(
  scene: ManuscriptNode, 
  file: GhostFile
): ResolvedConfig {
  const { configuration } = file;

  // 1. Resolve IDs (Scene Override -> Project Default)
  const contextId = scene.contextPackageRef || configuration.defaultContextRef;
  const promptId = scene.promptPresetRef || configuration.defaultPromptRef;

  // 2. Lookup Objects
  const contextConfig = configuration.contextPackages.find(c => c.id === contextId);
  const promptConfig = configuration.promptPresets.find(p => p.id === promptId);

  // 3. Fallback (Safety check)
  if (!contextConfig || !promptConfig) {
    throw new Error("Configuration Missing: IDs not found in definitions.");
  }

  return { contextConfig, promptConfig };
}
5. Development Plan (Implementation Steps)
Step 1: Migration & State (Backend)
Update Types: Paste the new Zod schemas into ghost-file.ts.

Migration Script: Create a utility that runs on file open. If file.configuration is missing (old files), inject default "Standard" presets so the app doesn't crash.

Store Update: Update the Zustand store to handle addContextPackage, updatePromptPreset, assignSceneConfig.

Step 2: The Configuration UI (Frontend)
Settings Page: Build the AI Config modal.

Forms: Create the specific input forms for ContextPackage and PromptPreset.

Tip: Use a monospace font for the systemTemplate textarea.

Persist: Ensure clicking "Save" writes to the state (and triggers the file save).

Step 3: Scene Integration (Frontend)
Beat Card Update: Add the UI triggers (Gear icon).

Selector: Build the dropdowns that read from file.configuration.contextPackages.

Badge: Add visual indicator for overrides.

Step 4: Pipeline Refactor (AI Logic)
This is the critical step where we touch the LangGraph code.

Context Builder Node (Gemini):

Old: Hardcoded "Summarize this."

New: Accept retrievalInstruction from the ResolvedConfig.

Logic: If includeLore is false, skip the LanceDB query step.

Drafter Node (GPT):

Old: Hardcoded System Prompt.

New: Accept systemTemplate and temperature.

Logic: Perform string replacement:

TypeScript

let prompt = config.systemTemplate;
prompt = prompt.replace('{{CONTEXT_BLOCK}}', contextData);
prompt = prompt.replace('{{USER_BEAT}}', scene.beat);
Step 5: Testing
Unit Test: Run resolveSceneConfig logic to ensure Scene overrides correctly trumpet Project defaults.

E2E Test:

Create a "Test Prompt" that forces the AI to start every sentence with "BANANA".

Assign it to Scene 1.

Generate Scene 1. Verify output.

Generate Scene 2 (Default). Verify output does not have "BANANA".

6. Default Presets (JSON Bootstrapping)
When initializing a new project, populate it with these defaults so the user isn't staring at a blank screen.

Default Context:

JSON

{
  "name": "Standard Continuity",
  "includeLore": true,
  "includeState": true,
  "lookbackLimit": 1500,
  "retrievalInstruction": "Retrieve key character traits, current physical state, and immediate environmental details."
}
Default Prompt:

JSON

{
  "name": "Standard Prose",
  "temperature": 0.7,
  "systemTemplate": "You are a bestselling novelist. \n\nCONTEXT:\n{{CONTEXT_BLOCK}}\n\nTASK:\nExpand the following beat into a vivid scene. Show, don't tell.\n\nBEAT:\n{{USER_BEAT}}"
}