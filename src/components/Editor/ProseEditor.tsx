import { useProjectStore } from '../../stores/project'
import { BookOpen } from 'lucide-react'

export function ProseEditor() {
  const { currentProject } = useProjectStore()

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-950">
        <div className="text-center text-gray-400">
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <h3 className="text-lg font-medium mb-2">No Project Open</h3>
          <p className="text-sm">Create a new project or open an existing one</p>
          <p className="text-xs mt-1 text-gray-500">Use Cmd+N or Cmd+O</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-950">
      {/* Editor Header */}
      <div className="px-6 py-3 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              {currentProject.manifest.title}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Select a scene to begin writing
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>0 words</span>
            <span className="text-gray-700">|</span>
            <span>0 characters</span>
          </div>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="prose prose-invert prose-lg">
            <div className="text-gray-500 text-center py-20">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-sm">Select a scene from the manuscript panel</p>
              <p className="text-xs mt-2">or create a new scene with Cmd+Shift+N</p>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Footer / Status Bar */}
      <div className="px-6 py-2 border-t border-gray-800 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>Scene 1</span>
          <span className="text-gray-700">|</span>
          <span>Chapter 1</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{currentProject.manifest.wordCount} total words</span>
        </div>
      </div>
    </div>
  )
}
