# Legacy Code Analysis & Cleanup Required

**Date**: January 2, 2026  
**Status**: Multiple legacy systems coexisting with current architecture

---

## Executive Summary

There are **TWO PARALLEL AI GENERATION SYSTEMS** in the codebase:

1. **LEGACY SYSTEM** (Dead/Unused): `generation-workflow.ts` + `prompt-templates.ts` with `{{TEMPLATE_VARIABLES}}`
2. **CURRENT SYSTEM** (Active): Context Manager with `@function()` syntax

The legacy system is imported but **NEVER ACTUALLY USED** in the current UI.

---

## Current Active System (What Users Actually Use)

### **Entry Point**: Context Manager

**Location**: `src/features/context-manager/ContextManager.tsx`

**Flow**:

1. User creates Prompt Preset with `@function()` syntax
2. User clicks "Generate" → calls `contextManagerApi.generate()`
3. IPC Handler: `context-manager:generate` (line 740 in `context-manager-bridge.ts`)
4. Job enqueued with `userPrompt` (already contains resolved `@functions`)
5. `processGenerationJob()` uses `userPrompt` directly as system prompt
6. Goes straight to AI provider

**Syntax Used**: `@character()`, `@scene()`, `@lore()`, `@beat()`, `@description()`, etc.

**Template Variables**: NONE - Context functions are resolved to plain text before generation

---

## Legacy Dead System (Never Used)

### **1. AIGenerationPanel (Unused UI)**

**Location**: `src/features/prose-editor/AIGenerationPanel.tsx`

**Problems**:

- Component exists but is **NEVER RENDERED** in the app
- Uses old `window.ghostwriter.ai.generateProse()` API
- This API exists in `electron/main.ts:755` but is never called
- Would use `generation-workflow.ts` which has old template system

**Evidence it's unused**:

```typescript
// Check SceneEditor.tsx - AIGenerationPanel is NOT imported or used
// The floating action button opens Context Manager instead
```

### **2. generation-workflow.ts (Legacy)**

**Location**: `electron/ai/generation-workflow.ts`

**Used by**: Only the unused `ai:generate-prose` IPC handler

**What it does**:

- `compilePromptTemplate()` function (line 50-73)
- Replaces `{{CONTEXT_BLOCK}}`, `{{USER_BEAT}}`, `{{SCENE_NAME}}`, etc.
- Uses `buildSceneContext()` + `formatContextAsPrompt()`
- Has old vector search integration

**The Problem**:

- This ENTIRE workflow is bypassed by Context Manager
- The `{{TEMPLATE}}` syntax is DEAD CODE
- Vector search in this file is never triggered

### **3. prompt-templates.ts (Dead Code)**

**Location**: `electron/ai/prompt-templates.ts`

**316 lines of code** that are **COMPLETELY UNUSED**:

- `BUILT_IN_TEMPLATES` array (line 51-183) - 4 templates NEVER SHOWN TO USER
- `compileTemplate()` function (line 214-255) - Handlebars-style {{#if}}, {{#each}}
- `TemplateVariable` type system (line 8-18)
- `TemplateContext` interface (line 28-50)

**Only used in**:

- `context-manager-bridge.ts:719` - ONE LINE that's likely dead code too
- The old `ai:generate-prose` handler (never called)

### **4. context-builder.ts (Partially Legacy)**

**Location**: `electron/ai/context-builder.ts`

**Mixed Status**:

- `buildSceneContext()` - Used by old workflow **AND** one spot in `context-manager-bridge.ts:686`
- `formatContextAsPrompt()` - Used only by legacy `generation-workflow.ts`

**Issue**: The `buildSceneContext()` usage in `context-manager-bridge.ts` looks like dead code from refactoring

### **5. ConfigurationPanel Template Variables (Legacy UI)**

**Location**: `src/features/context-manager/panels/ConfigurationPanel.tsx:52-57`

```typescript
const TEMPLATE_VARIABLES = [
  { var: "{{CONTEXT_BLOCK}}", desc: "Full context block..." },
  { var: "{{USER_BEAT}}", desc: "Scene beat" },
  // ... more dead variables
];
```

**Problem**: These are shown in the UI but **DON'T WORK** with the current system

- Users see documentation for `{{TEMPLATE}}` syntax
- But actual system uses `@function()` syntax
- Confusing and misleading

---

## Files To DELETE

### **Complete Removal** (Zero Dependencies)

1. **`electron/ai/prompt-templates.ts`** (316 lines)

   - All built-in templates unused
   - `compileTemplate()` never called by current system
   - `TemplateVariable` types obsolete

2. **`electron/ai/generation-workflow.ts`** (317 lines)

   - `AIGenerationWorkflow` class only used by dead IPC handler
   - `compilePromptTemplate()` function dead code
   - Vector search integration bypassed

3. **`src/features/prose-editor/AIGenerationPanel.tsx`** (403 lines)
   - Never imported in any active component
   - Uses dead `generateProse` API
   - Entire UI never rendered

### **Partial Cleanup** (Remove Dead Sections)

4. **`electron/ipc/context-manager-bridge.ts`**

   - **Remove** imports: `import type { PromptTemplate, TemplateContext } from '../ai/prompt-templates.js'`
   - **Remove** import: `compileTemplate`
   - **Remove** lines 686-723: The `buildSceneContext` + `compileTemplate` code block
   - **Remove** the BUILT_IN_TEMPLATES usage

5. **`electron/ai/context-builder.ts`**

   - **Keep** `buildSceneContext()` for now (verify if still needed)
   - **Delete** `formatContextAsPrompt()` function (only used by dead workflow)
   - **Delete** `SceneContext` interface fields that were for template system

6. **`electron/main.ts`**

   - **Delete** IPC handler `ai:generate-prose` (line 755-810)
   - **Delete** import of `AIGenerationWorkflow`
   - **Delete** `getVectorDbInstance()` helper if only used by dead handler

7. **`src/features/context-manager/panels/ConfigurationPanel.tsx`**

   - **Delete** `TEMPLATE_VARIABLES` array (line 52-57)
   - **Delete** UI rendering of template variables (line 551-573)
   - Remove misleading documentation about `{{TEMPLATES}}`

8. **`electron/project/types.ts`**
   - **Clean up** comments referencing `{{TEMPLATE}}` syntax (line 66, 449, 455)
   - Update `createEmptyProject()` default template to use `@functions` only

---

## What's Actually Being Used (Keep These)

### **Active System**

1. **`electron/ipc/context-manager-bridge.ts`**

   - `resolveFunctions()` handler (line 878-1100) - **CORE FEATURE**
   - `@character()`, `@scene()`, `@lore()`, etc. resolution
   - `context-manager:generate` handler (line 740-800)
   - `processGenerationJob()` function (line 1205-1312)

2. **`src/features/context-manager/*`**

   - `ContextManager.tsx` - Main UI
   - `editors/ComposerEditor.tsx` - Monaco editor with `@function()` autocomplete
   - `editors/GeneratePresetEditor.tsx` - Preset creation
   - `hooks/useContextManagerApi.ts` - IPC bridge

3. **`electron/ai/generation-queue.ts`**

   - Job queue management
   - Used by `processGenerationJob()`

4. **`electron/ai/config.ts`** + **`electron/ai/providers/*`**
   - AI provider abstractions
   - Used by generation queue

### **Maybe Keep** (Need Verification)

5. **`electron/ai/context-builder.ts`**

   - `buildSceneContext()` - Check if still needed
   - Used in one spot in `context-manager-bridge.ts:686`
   - Could be dead code from refactoring

6. **`electron/ai/resolver.ts`**
   - `resolveSceneConfig()` - Scene config inheritance
   - Imported by `generation-workflow.ts` (dead) but might be used elsewhere

---

## Impact Analysis

### **Lines of Code to Delete**: ~1,500+ lines

### **Breaking Changes**: NONE

- The legacy system was never exposed to users
- All existing Prompt Presets use `@function()` syntax
- No migration needed

### **Benefits**:

1. **Reduced confusion** - One clear system instead of two
2. **Simpler codebase** - 1,500 fewer lines to maintain
3. **Clearer documentation** - Remove misleading `{{TEMPLATE}}` references
4. **Faster builds** - Less code to compile
5. **Better onboarding** - New devs won't wonder which system to use

---

## Verification Checklist

Before deleting, verify these are truly unused:

- [ ] Search for imports of `AIGenerationWorkflow` (should only be in dead code)
- [ ] Search for `generateProse` IPC calls from renderer (should be zero)
- [ ] Check if `AIGenerationPanel` is imported anywhere (should be zero)
- [ ] Verify `BUILT_IN_TEMPLATES` is never used in current UI
- [ ] Check if `formatContextAsPrompt` has any non-legacy callers
- [ ] Verify `compileTemplate` is only called from dead code
- [ ] Test that Context Manager generation still works after cleanup

---

## Recommended Cleanup Order

### **Phase 1: Safe Deletions** (Zero Risk)

1. Delete `prompt-templates.ts` entirely
2. Delete `generation-workflow.ts` entirely
3. Delete `AIGenerationPanel.tsx` entirely
4. Remove `TEMPLATE_VARIABLES` from `ConfigurationPanel.tsx`

### **Phase 2: IPC Cleanup** (Low Risk)

5. Remove `ai:generate-prose` handler from `main.ts`
6. Remove template-related imports from `context-manager-bridge.ts`
7. Clean up dead `buildSceneContext()` calls

### **Phase 3: Refactor** (Medium Risk - Test First)

8. Verify `context-builder.ts` usage
9. Remove `formatContextAsPrompt()` if unused
10. Simplify `buildSceneContext()` or remove if dead

### **Phase 4: Documentation**

11. Update `types.ts` comments to remove `{{TEMPLATE}}` references
12. Update default preset in `createEmptyProject()` to show `@functions` only
13. Add comments explaining the active system

---

## Testing After Cleanup

**Critical Tests**:

1. Create new Prompt Preset with `@functions`
2. Generate prose using preset
3. Verify `@character()`, `@lore()`, `@beat()`, `@description()` resolve correctly
4. Check that generation completes successfully
5. Verify no console errors about missing modules

**Regression Tests**:

1. Load existing project with presets
2. Ensure presets still work
3. Check Context Manager UI still renders
4. Verify autocomplete for `@functions` still works

---

## Conclusion

**The app has TWO complete AI generation systems built in parallel:**

- **Old system**: `{{TEMPLATES}}` with vector search, never exposed to users
- **New system**: `@functions()` in Context Manager, currently active

**Recommendation**: Delete the entire old system (1,500+ lines) to reduce confusion and technical debt.

**Risk**: Extremely low - the old system was scaffolding that never shipped.

**Action**: Delete listed files and cleanup dead imports/references.
