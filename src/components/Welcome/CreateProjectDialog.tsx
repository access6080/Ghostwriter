import { useState } from 'react'
import { X, FolderOpen } from 'lucide-react'
import { useProjectStore } from '../../stores/project'

interface CreateProjectDialogProps {
  onClose: () => void
}

export function CreateProjectDialog({ onClose }: CreateProjectDialogProps) {
  const { createProject } = useProjectStore()
  const [projectName, setProjectName] = useState('')
  const [author, setAuthor] = useState('')
  const [location, setLocation] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const handleChooseLocation = async () => {
    try {
      // Use the file dialog to choose a directory
      const result = await window.ghostwriter.file.chooseDirectory()
      if (result.success && result.path) {
        setLocation(result.path)
      }
    } catch (error) {
      console.error('Failed to choose directory:', error)
    }
  }

  const handleCreate = async () => {
    if (!projectName.trim() || !author.trim() || !location) {
      alert('Please fill in all fields')
      return
    }

    setIsCreating(true)
    try {
      // Create the project with the chosen location
      await createProject(projectName, author, location)
      onClose()
    } catch (error) {
      console.error('Failed to create project:', error)
      alert('Failed to create project: ' + (error as Error).message)
    } finally {
      setIsCreating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'Enter' && e.metaKey) {
      handleCreate()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-lg mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold">Create New Project</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Project Name */}
          <div>
            <label htmlFor="projectName" className="block text-sm font-medium mb-2 text-gray-300">
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="My Novel"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
              autoFocus
            />
          </div>

          {/* Author Name */}
          <div>
            <label htmlFor="author" className="block text-sm font-medium mb-2 text-gray-300">
              Author Name
            </label>
            <input
              id="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="John Doe"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium mb-2 text-gray-300">
              Location
            </label>
            <div className="flex gap-2">
              <input
                id="location"
                type="text"
                value={location}
                readOnly
                placeholder="Choose where to save your project..."
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded focus:outline-none text-gray-400"
              />
              <button
                onClick={handleChooseLocation}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded flex items-center gap-2 transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                Browse
              </button>
            </div>
            {location && projectName && (
              <p className="mt-2 text-xs text-gray-500">
                Project will be created at: {location}/{projectName.replace(/[^a-zA-Z0-9-_ ]/g, '_')}/{projectName.replace(/[^a-zA-Z0-9-_ ]/g, '_')}.ghost
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
            disabled={isCreating}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={isCreating || !projectName.trim() || !author.trim() || !location}
            className="px-4 py-2 bg-gold/20 hover:bg-gold/30 disabled:bg-gray-700 disabled:text-gray-500 border border-gold/40 rounded text-gold font-medium transition-all hover-glow"
          >
            {isCreating ? 'Creating...' : 'Create Project'}
          </button>
        </div>

        {/* Keyboard Hint */}
        <div className="px-6 pb-4 text-xs text-gray-500 text-center">
          Press <kbd className="px-1.5 py-0.5 bg-gray-800 rounded">Esc</kbd> to cancel or{' '}
          <kbd className="px-1.5 py-0.5 bg-gray-800 rounded">⌘Enter</kbd> to create
        </div>
      </div>
    </div>
  )
}
