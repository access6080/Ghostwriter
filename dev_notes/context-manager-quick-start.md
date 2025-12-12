# Context Manager Quick Start Guide

## Opening the Context Manager

1. **From Main Window:**

   - Click the "Context Manager" button in the titlebar (next to Settings)
   - The button shows a ✨ Sparkles icon
   - Only visible when a project is open

2. **Programmatically:**
   ```typescript
   await window.ghostwriter.contextManager.open({
     projectId: filePath,
     sceneId: sceneId, // optional
   });
   ```

## Using Templates

### Viewing Built-in Templates

1. Click the "Templates" tab (📖 icon)
2. Browse the template list on the left
3. Click a template to see details on the right

**Built-in Templates:**

- **Prose Generation (Default)** - Full context for scene writing
- **Rewrite - Enhance Dialogue** - Focus on character voice
- **Rewrite - Adjust Pacing** - Speed up/slow down scenes
- **Analyze State Changes** - Extract entity state deltas

### Selecting a Template

1. Go to Templates tab
2. Click on a template in the list
3. The border will turn yellow when selected
4. Switch to Context tab to see the compiled result

## Viewing Context

1. Click the "Context" tab (📄 icon)
2. View the compiled prompt in the preview area
3. Click "Refresh" to rebuild context
4. Context updates automatically when:
   - You select a different template
   - The scene changes in the main window

## Context Preview Format

The preview shows exactly what will be sent to the AI:

```
Book: [Book Title]
Act: [Act Name]
Chapter: [Chapter Name]

Scene: [Scene Name]
Location in Story: [Hierarchy]

Beat/Summary: [Scene Beat]

## Character & Entity States
- Character Name: { state object }

## Relevant Lore
### Entity Name
Entity description

## Previous Context
### Previous Scene Name
Previous scene prose

## Additional Notes
User notes (if provided)

[Template-specific instructions]
```

## Creating Custom Templates (Coming in Phase 4)

Template syntax uses Handlebars-like variables:

```handlebars
You are writing a scene. Scene:
{{scene_name}}

{{#if scene_beat}}
  Beat:
  {{scene_beat}}
{{/if}}

{{#if entity_states}}
  ## Characters
  {{#each entity_states}}
    -
    {{@key}}:
    {{this}}
  {{/each}}
{{/if}}

Write the scene following these guidelines...
```

### Available Variables

- `{{scene_name}}` - Scene title
- `{{scene_beat}}` - Scene beat/summary
- `{{scene_hierarchy}}` - Act → Chapter → Scene location
- `{{entity_states}}` - Object of entity states at this scene
- `{{previous_scenes}}` - Array of previous scenes with prose
- `{{relevant_lore}}` - Array of relevant codex entries
- `{{act_name}}` - Current act name
- `{{chapter_name}}` - Current chapter name
- `{{book_name}}` - Project title
- `{{user_notes}}` - Custom user notes

### Conditionals

```handlebars
{{#if variable}}
  This shows only if variable exists and is not empty
{{/if}}
```

### Loops

```handlebars
{{#each array}}
  {{this.property}}
  - Access array item properties
  {{this}}
  - Access the item itself
{{/each}}
```

For objects:

```handlebars
{{#each entity_states}}
  {{@key}}:
  {{this}}
  - @key is the property name
{{/each}}
```

## API Reference

### Window Management

```typescript
// Open Context Manager
const result = await window.ghostwriter.contextManager.open({
  projectId: string,
  sceneId: string,
});

// Close Context Manager
await window.ghostwriter.contextManager.close();

// Check if open
const { isOpen } = await window.ghostwriter.contextManager.isOpen();

// Focus window
await window.ghostwriter.contextManager.focus();
```

### State Management

```typescript
// Get current state
const state = await window.ghostwriter.contextManager.getState();
// Returns: { isOpen, currentProjectId, currentSceneId, selectedTemplateId, customTemplates }

// Set active scene
await window.ghostwriter.contextManager.setScene(projectId, sceneId);
```

### Template Management

```typescript
// Get all templates (or by category)
const templates = await window.ghostwriter.contextManager.getTemplates();
const generationTemplates =
  await window.ghostwriter.contextManager.getTemplates("generation");

// Get single template
const template = await window.ghostwriter.contextManager.getTemplate(
  templateId
);

// Select a template
await window.ghostwriter.contextManager.selectTemplate(templateId);
```

### Context Building

```typescript
// Build context with optional template
const result = await window.ghostwriter.contextManager.buildContext({
  projectId: string,
  sceneId: string,
  beat: string,
  templateId: string,
});

// Returns:
// {
//   success: boolean,
//   context?: SceneContext,
//   templateContext?: TemplateContext,
//   compiledPrompt?: string,
//   error?: string
// }
```

### Event Listeners

```typescript
// Listen for state updates
const unsubscribe = window.ghostwriter.contextManager.onStateUpdate((state) => {
  console.log("State updated:", state);
});

// Listen for scene changes
const unsubscribe = window.ghostwriter.contextManager.onSceneChanged((data) => {
  console.log("Scene changed:", data.projectId, data.sceneId);
});

// Listen for project close
const unsubscribe = window.ghostwriter.contextManager.onProjectClosed(() => {
  console.log("Project closed");
});

// Listen for template updates
const unsubscribe = window.ghostwriter.contextManager.onTemplatesUpdated(
  (templates) => {
    console.log("Templates updated:", templates);
  }
);

// Don't forget to unsubscribe!
unsubscribe();
```

### Cross-Window Sync

```typescript
// Notify Context Manager of scene change (from main window)
await window.ghostwriter.contextManager.notifySceneChange(projectId, sceneId);

// Notify Context Manager of project close (from main window)
await window.ghostwriter.contextManager.notifyProjectClose();
```

## Tips & Tricks

1. **Keep Context Manager open** - It stays synchronized with your main window
2. **Use templates for consistency** - Templates ensure prompts are consistent across scenes
3. **Refresh when needed** - Click Refresh if context seems stale
4. **Switch templates freely** - Try different templates to see different context formats
5. **Check empty states** - The UI guides you if project/scene is missing

## Keyboard Shortcuts (Coming Soon)

- `Cmd/Ctrl + Shift + K` - Toggle Context Manager
- `Cmd/Ctrl + R` - Refresh context
- `1-4` - Switch tabs (Context, Templates, AI, Settings)

## Troubleshooting

**Context Manager won't open**

- Make sure a project is open in the main window
- Check console for errors

**Context is empty**

- Make sure a scene is selected in the main window
- Click "Refresh" in the Context panel

**Template not showing in preview**

- Make sure a template is selected in the Templates tab
- Switch to Context tab to see the result

**Window won't close**

- Try clicking the X button in the header
- If stuck, restart the app

## Architecture Notes

### Window Communication

The Context Manager is a **separate BrowserWindow** that communicates with the main window via IPC:

```
Main Window ←→ Main Process ←→ Context Manager Window
```

**Benefits:**

- Context Manager can stay open while working
- Non-blocking - doesn't interfere with main window
- Can be positioned on second monitor
- Independent state management

### State Synchronization

State is managed in the **main process** and synchronized to both windows:

```typescript
// Main process keeps single source of truth
contextManagerState = {
  isOpen: boolean,
  currentProjectId: string | null,
  currentSceneId: string | null,
  selectedTemplateId: string | null,
  customTemplates: PromptTemplate[]
}
```

When state changes:

1. Update in main process
2. Send update to Context Manager window
3. Optionally notify main window

---

**Need help?** Check the implementation details in `dev_notes/context-manager-phase1-complete.md`
