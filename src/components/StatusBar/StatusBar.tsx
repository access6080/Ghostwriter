import { useProjectStore } from '../../stores/project'
import { Save, FileText } from 'lucide-react'

export function StatusBar() {
  const { currentProject, isDirty, lastSaved } = useProjectStore()

  if (!currentProject) {
    return (
      <div className="h-6 px-4 bg-gray-950 border-t border-gray-800 flex items-center justify-between text-xs text-gray-600">
        <div>No project loaded</div>
      </div>
    )
  }

  const formatTime = (isoString: string | null) => {
    if (!isoString) return 'Never'
    const date = new Date(isoString)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="h-6 px-4 bg-[#09090B] border-t border-gray-800/50 flex items-center justify-between text-xs text-gray-400">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <FileText className="w-3 h-3 text-gold" />
          {currentProject.manifest.title}
        </span>
        <span className="text-gray-700">·</span>
        <span className="text-gray-500">{currentProject.manifest.wordCount.toLocaleString()} words</span>
        <span className="text-gray-700">·</span>
        <span className="text-gray-500">{currentProject.manifest.sceneCount} scenes</span>
      </div>

      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <Save className={`w-3 h-3 ${isDirty ? 'text-gold' : 'text-green-500'}`} />
          {isDirty ? 'Modified' : 'Saved'}
        </span>
        {lastSaved && (
          <>
            <span className="text-gray-700">·</span>
            <span className="text-gray-500">Last saved: {formatTime(lastSaved)}</span>
          </>
        )}
      </div>
    </div>
  )
}
