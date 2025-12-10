# Phase 7: Temporal State Engine

**Date:** December 10, 2025  
**Status:** ✅ Complete

## Overview

Implemented the Temporal State Engine - the backbone of the "Split-Brain AI" architecture. This feature enables precise entity state tracking at any point in the manuscript, solving the "AI amnesia" problem where LLMs lose track of character states over long narratives.

## Architecture Philosophy

### Why Temporal State Matters

1. **Precise vs Fuzzy Context**: Vector search (Phase 8) is excellent for _lore_ (static information), but poor for _status_ (dynamic information). The temporal state engine provides precise, structured data.

2. **Solving AI Amnesia**: Even with 200K+ context windows, LLMs struggle to track implicit state changes across a novel. Feeding explicit JSON state (`{ "health": "injured", "location": "kitchen" }`) ensures consistency.

3. **State Machine Approach**: Treats the novel as a state machine rather than just text, enabling the AI to "know" the exact situation at any scene.

### Design Decisions

1. **Backend-First**: Core logic is solid and complete; UI is optional and non-intrusive.
2. **Shallow Override**: Scene overrides replace individual keys, not entire state objects.
3. **Future-Ready**: Built `buildAIContextPacket()` for Phase 10 (LangGraph Orchestration).

## Files Created

### Core Engine

**`src/features/temporal-state/state-engine.ts`**

- `getSceneState(sceneId, data)` - Get all entity states at a scene
- `getEntityState(sceneId, entityId, data)` - Get single entity state
- `hasStateOverride(sceneId, entityId, data)` - Check for overrides
- `getEntityStateChanges(entityId, data)` - Find all changes for an entity
- `getSceneStateChanges(sceneId, data)` - Find all changes at a scene
- `getSceneContext(sceneId, data)` - Get referenced entities with state
- `buildAIContextPacket(sceneId, data)` - Build context for AI generation
- `flattenScenes(nodes)` - Get ordered scene list from manuscript tree
- `diffStates(base, new)` - Compare two states

### UI Components

**`src/features/temporal-state/SceneStatePanel.tsx`**

- Displays entity states for the active scene
- Non-intrusive: only shows referenced entities
- Allows adding/editing state overrides inline
- Visual indicators for modified states

**`src/features/temporal-state/StateOverrideEditor.tsx`**

- Key-value editor for state properties
- Supports JSON values (numbers, booleans, arrays, objects)
- Shows which keys are from default vs override

**`src/features/temporal-state/StateTimeline.tsx`**

- Horizontal timeline visualization
- Shows where entity states change across manuscript
- Click markers to jump to scenes
- Sorted by change frequency

**`src/features/temporal-state/index.ts`**

- Clean exports for all components and functions

### Integration

**`src/components/Codex/CodexPanel.tsx`**

- Added tabbed interface: Codex | Timeline | State
- State tab shows `SceneStatePanel` for active scene
- Timeline tab shows `StateTimeline` overview

## State Resolution Algorithm

```typescript
function getSceneState(sceneId: string, data: GhostFile): EntityStateMap {
  const states: EntityStateMap = {};

  for (const [entityId, entry] of Object.entries(data.codex)) {
    const baseState = entry.defaultState || {};
    const override = data.timeline[sceneId]?.[entityId] || {};

    // Shallow merge - override wins
    states[entityId] = { ...baseState, ...override };
  }

  return states;
}
```

## AI Context Packet Structure

For Phase 10 (LangGraph), the engine generates:

```typescript
{
  scene: {
    id: "uuid",
    title: "Scene Title",
    beat: "Story beat description",
    path: ["Book 1", "Act 2", "Chapter 5"]
  },
  entityStates: {
    "character-uuid": { health: "injured", location: "kitchen" },
    "item-uuid": { condition: "broken" }
  },
  referencedEntities: [
    {
      id: "character-uuid",
      name: "John",
      type: "character",
      description: "The protagonist...",
      currentState: { health: "injured", location: "kitchen" }
    }
  ]
}
```

## UI Features

### Scene State Panel

- Shows entities referenced in the active scene
- Purple "modified" badge for overridden states
- Inline key-value editor
- "Reset to Default" button
- Add entity tracking via + button

### State Timeline

- Mini bar visualization per entity
- Purple markers for state changes
- Click to jump to scene
- Expandable details showing what changed

### Tab Integration

- Codex tab: Existing entity management
- Timeline tab: See all state changes across manuscript
- State tab: Edit states for current scene (requires scene selection)

## Testing Notes

- ✅ TypeScript compilation passes
- ✅ State resolution works correctly
- ✅ Override merging preserves unmodified keys
- ✅ Timeline visualization shows correct markers
- ✅ Tab switching works in CodexPanel

## Usage Examples

### Manual State Management

1. Open a scene in the editor
2. Switch to "State" tab in right sidebar
3. Click + to add an entity to track
4. Edit state properties (e.g., `health: "injured"`)
5. State persists in project's timeline

### Viewing Timeline

1. Switch to "Timeline" tab
2. See entities with state changes
3. Click entity to expand change list
4. Click scene marker to jump to that scene

## Future Enhancements

### Phase 10 Integration

- AI Critic analyzes prose and suggests state updates
- Automatic detection: "He got shot" → suggest `health: "injured"`

### Potential Features

- Undo/redo for state changes
- State templates (presets like "injured", "dead")
- Visual state diff between scenes
- State validation rules
- Bulk state operations

## Acceptance Criteria

- ✅ `getSceneState()` function returns merged state
- ✅ Per-scene state override UI works
- ✅ Timeline visualization shows state changes
- ✅ State validation (JSON parsing) works
- ✅ Character default state + scene override merges correctly
- ✅ AI context packet structure ready for Phase 10
