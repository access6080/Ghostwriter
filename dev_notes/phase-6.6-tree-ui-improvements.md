# Phase 6.6: Tree UI Improvements

**Date:** December 10, 2025  
**Status:** ✅ Complete

## Overview

Refined the beat sheet tree design with a cleaner badge system and implemented smart auto-naming for manuscript nodes.

## Changes Made

### 1. Badge Design Update

**Before:**

- Full type name ("book", "act", "chapter", "scene")
- Background colored pills on the left side
- Too visually prominent

**After:**

- Single capital letter (B, A, C, S)
- Text color-coded without background
- Positioned on the right side of node names
- More subtle and professional appearance

**Color Scheme:**

- Book: Blue (`text-blue-400`)
- Act: Green (`text-green-400`)
- Chapter: Yellow (`text-yellow-400`)
- Scene: Purple (`text-purple-400`)

### 2. Auto-Naming System

Implemented intelligent naming conventions:

**Book:**

- Requires manual title input
- Cannot proceed without a name

**Act:**

- Auto-generated: "Act 1", "Act 2", etc.
- Title input disabled
- Increments based on existing acts

**Chapter:**

- Optional manual naming
- Auto-generated if empty: "Chapter 1", "Chapter 2", etc.
- Placeholder shows default name
- Input enabled but not required

**Scene:**

- Auto-generated: "Scene 1", "Scene 2", etc.
- Title input disabled
- Increments based on existing scenes

### 3. Dialog Improvements

**AddNodeDialog enhancements:**

- Dynamic label: shows "\*" for required, "(optional)" for optional
- Context-aware placeholder text
- Auto-focus on book title input only
- Disabled state for auto-named fields
- Sibling count tracking for accurate numbering

## Technical Details

### Files Modified

1. `src/features/beat-sheet/BeatSheet.tsx`

   - Updated `TreeNode` badge rendering
   - Added sibling count calculation in dialog
   - Removed word count margin for better spacing

2. `src/features/beat-sheet/AddNodeDialog.tsx`
   - Added `siblingCount` prop
   - Implemented `generateAutoName()` helper
   - Added `requiresManualName` and `allowsOptionalName` logic
   - Updated form validation

### Key Functions

```typescript
// Generate numbered names
generateAutoName(nodeType: NodeType): string {
  const number = siblingCount + 1
  switch (nodeType) {
    case 'act': return `Act ${number}`
    case 'chapter': return `Chapter ${number}`
    case 'scene': return `Scene ${number}`
  }
}
```

## User Experience Improvements

1. **Faster workflow**: Acts and scenes created instantly without naming friction
2. **Cleaner visual hierarchy**: Single-letter badges less distracting
3. **Flexible chapters**: Authors can name important chapters while auto-numbering others
4. **Consistent numbering**: Automatic increment prevents duplicate/skipped numbers
5. **Better scanability**: Color-coded letters on right help identify node types at a glance

## Testing Notes

- ✅ TypeScript compilation passes
- ✅ Badge colors display correctly
- ✅ Auto-naming increments properly
- ✅ Book title validation works
- ✅ Chapter optional naming works
- ✅ Act and scene inputs properly disabled

## Next Steps

Consider adding:

- Bulk rename operations
- Custom naming templates
- Number format options (Roman numerals, etc.)
- Badge customization in settings
