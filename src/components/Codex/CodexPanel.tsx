import { useProjectStore } from '../../stores/project'
import { BookMarked } from 'lucide-react'
import { CodexList } from '../../features/codex/CodexList'

export function CodexPanel() {
  const { currentProject } = useProjectStore()

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center text-gray-400">
          <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No project loaded</p>
          <p className="text-xs mt-1">Codex will appear here</p>
        </div>
      </div>
    )
  }

  return <CodexList />

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <CodexList />
    </div>
  )
}
