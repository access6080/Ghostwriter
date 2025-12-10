# Phase 6.5: Editor Tabs System

## Overview

Implemented a tabs system for the prose editor that allows multiple documents to be open simultaneously, and added support for combined views of chapters and acts.

## Changes Made

### New Files

1. **`src/features/prose-editor/editor-store.ts`**

   - Zustand store for managing editor tabs
   - Supports `TabType`: 'scene' | 'chapter' | 'act' | 'book'
   - Actions: `openTab`, `closeTab`, `setActiveTab`, `markTabDirty`, `closeAllTabs`, `closeOtherTabs`

2. **`src/features/prose-editor/EditorTabs.tsx`**

   - Visual tab bar component
   - Type-specific icons and colors per tab type
   - Close buttons with dirty indicator
   - Active tab highlighting

3. **`src/features/prose-editor/SceneEditor.tsx`**
   - Extracted editor logic from ProseEditor
   - Supports both single scene editing and combined views
   - Read-only mode for chapter/act/book combined views
   - Shows scene count for combined views

### Modified Files

1. **`src/features/prose-editor/ProseEditor.tsx`**

   - Refactored to use tabs system
   - Renders EditorTabs bar and delegates to SceneEditor
   - Shows empty state when no tabs open

2. **`src/features/beat-sheet/BeatSheet.tsx`**
   - Click on scene → Opens scene in new tab (or activates existing)
   - Double-click on chapter/act/book → Opens combined view tab

## Features

### Tab System

- Multiple tabs can be open simultaneously
- Click on scene in beat sheet opens it in a new tab
- Clicking existing tab brings it to focus
- Close individual tabs with × button
- Middle-click or close button to close tabs

### Combined Views

- Double-click on chapter → View all scenes combined
- Double-click on act → View all chapters/scenes combined
- Double-click on book → View entire book content
- Combined views are read-only (edit individual scenes instead)
- Shows total word count and scene count

### Visual Feedback

- Dirty indicator (dot) when unsaved changes
- Type-specific icons:
  - Scene: FileText (purple)
  - Chapter: FolderOpen (yellow)
  - Act: BookOpen (green)
  - Book: Library (blue)
- Locked icon for read-only combined views

## Next Steps

- Add "Close All" and "Close Others" context menu
- Add tab reordering via drag-and-drop
- Persist open tabs across sessions
- Add keyboard shortcuts (Ctrl+W to close tab)
