import { FolderOpen, FilePlus, BookOpen, Github } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { useState } from 'react'
import { CreateProjectDialog } from './CreateProjectDialog'

export function WelcomeScreen() {
  const { loadProject } = useProjectStore()
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const handleOpenProject = async () => {
    try {
      await loadProject()
    } catch (error) {
      console.error('Failed to load project:', error)
    }
  }

  return (
    <>
      <div className="h-full w-full flex items-center justify-center bg-gray-950">
        <div className="w-full max-w-4xl px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <BookOpen className="w-16 h-16 text-blue-500" />
            </div>
            <h1 className="text-4xl font-bold mb-2">Ghostwriter Desktop</h1>
            <p className="text-gray-400 text-lg">
              A local-first creative writing IDE with AI assistance
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4 mb-12">
            <button
              onClick={() => setShowCreateDialog(true)}
              className="group flex flex-col items-center p-8 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-blue-500 rounded-lg transition-all"
            >
              <FilePlus className="w-12 h-12 mb-4 text-blue-500" />
              <h3 className="text-xl font-semibold mb-2">New Project</h3>
              <p className="text-gray-400 text-sm text-center">
                Start a new novel or story project
              </p>
              <span className="mt-4 text-xs text-gray-500 font-mono">⌘N</span>
            </button>

            <button
              onClick={handleOpenProject}
              className="group flex flex-col items-center p-8 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-blue-500 rounded-lg transition-all"
            >
              <FolderOpen className="w-12 h-12 mb-4 text-green-500" />
              <h3 className="text-xl font-semibold mb-2">Open Project</h3>
              <p className="text-gray-400 text-sm text-center">
                Open an existing .ghost file
              </p>
              <span className="mt-4 text-xs text-gray-500 font-mono">⌘O</span>
            </button>
          </div>

          {/* Recent Projects Section */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4 text-gray-300">Recent Projects</h2>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <p className="text-gray-500 text-center text-sm">
                No recent projects yet. Create or open a project to get started.
              </p>
            </div>
          </div>

          {/* Footer Links */}
          <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
            <a
              href="#"
              className="flex items-center gap-2 hover:text-blue-500 transition-colors"
              onClick={(e) => {
                e.preventDefault()
                // TODO: Open documentation
              }}
            >
              <BookOpen className="w-4 h-4" />
              Documentation
            </a>
            <span className="text-gray-700">•</span>
            <a
              href="#"
              className="flex items-center gap-2 hover:text-blue-500 transition-colors"
              onClick={(e) => {
                e.preventDefault()
                // TODO: Open GitHub
              }}
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
          </div>
        </div>
      </div>

      {/* Create Project Dialog */}
      {showCreateDialog && (
        <CreateProjectDialog onClose={() => setShowCreateDialog(false)} />
      )}
    </>
  )
}
