import { useProjectStore } from '../../stores/project'
import { FileText, FolderClosed, Book, Film } from 'lucide-react'
import type { ManuscriptNode } from '../../../electron/project/types'

export function BeatSheet() {
  const { currentProject, addManuscriptNode } = useProjectStore()

  const handleAddNode = (type: 'book' | 'act' | 'chapter' | 'scene') => {
    const title = window.prompt(`Enter ${type} title:`)
    if (!title) return
    addManuscriptNode(null, type, title)
  }

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center text-gray-400">
          <Book className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No project loaded</p>
          <p className="text-xs mt-1">Create or open a project to begin</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-white">Manuscript</h2>
          <div className="flex gap-1">
            <button
              onClick={() => handleAddNode('chapter')}
              className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded transition-colors"
              title="Add Chapter"
            >
              Ch
            </button>
            <button
              onClick={() => handleAddNode('scene')}
              className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded transition-colors"
              title="Add Scene (Cmd+Shift+N)"
            >
              Sc
            </button>
          </div>
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto p-2">
        {currentProject.manuscript.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No manuscript nodes yet</p>
            <button
              onClick={() => handleAddNode('chapter')}
              className="mt-3 px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 rounded transition-colors"
            >
              Add First Chapter
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {currentProject.manuscript.map((node) => (
              <ManuscriptTreeNode key={node.id} node={node} level={0} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

interface ManuscriptTreeNodeProps {
  node: ManuscriptNode
  level: number
}

function ManuscriptTreeNode({ node, level }: ManuscriptTreeNodeProps) {
  const handleClick = () => {
    // TODO: Set active node for prose editor
    console.log('Selected node:', node.id)
  }

  const getIcon = () => {
    switch (node.type) {
      case 'book':
        return <Book className="w-4 h-4" />
      case 'act':
        return <Film className="w-4 h-4" />
      case 'chapter':
        return <FolderClosed className="w-4 h-4" />
      case 'scene':
        return <FileText className="w-4 h-4" />
    }
  }

  const getColor = () => {
    switch (node.type) {
      case 'book':
        return 'text-blue-400'
      case 'act':
        return 'text-green-400'
      case 'chapter':
        return 'text-yellow-400'
      case 'scene':
        return 'text-purple-400'
    }
  }

  return (
    <div>
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded hover:bg-gray-800 transition-colors text-left"
        style={{ paddingLeft: `${level * 1 + 0.5}rem` }}
      >
        <span className={getColor()}>{getIcon()}</span>
        <span className="flex-1 truncate text-gray-200">{node.title}</span>
        {node.type === 'scene' && node.wordCount !== undefined && (
          <span className="text-xs text-gray-500">{node.wordCount}w</span>
        )}
      </button>
      {node.children.length > 0 && (
        <div className="mt-1">
          {node.children.map((child) => (
            <ManuscriptTreeNode key={child.id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
