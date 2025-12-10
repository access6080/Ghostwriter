import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
// @ts-ignore - Typography extension lacks type declarations
import Typography from '@tiptap/extension-typography'

/**
 * Tiptap extensions configuration for prose editor
 */
export const editorExtensions = [
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3],
    },
  }),
  Placeholder.configure({
    placeholder: 'Start writing your scene...',
  }),
  CharacterCount,
  Typography,
]
