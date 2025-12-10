import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import Typography from '@tiptap/extension-typography'

/**
 * Tiptap extensions configuration for prose editor
 */
export const editorExtensions = [
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3],
    },
    history: {
      depth: 100,
      newGroupDelay: 500,
    },
  }),
  Placeholder.configure({
    placeholder: 'Start writing your scene...',
  }),
  CharacterCount,
  Typography,
]
