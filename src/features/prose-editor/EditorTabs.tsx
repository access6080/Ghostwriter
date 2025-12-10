import { X, FileText, FolderOpen, BookOpen, Library } from 'lucide-react'
import { useEditorStore, TabType } from './editor-store'

export function EditorTabs() {
  const { tabs, activeTabId, setActiveTab, closeTab } = useEditorStore()

  if (tabs.length === 0) {
    return null
  }

  const getTabIcon = (type: TabType) => {
    switch (type) {
      case 'scene':
        return <FileText className="w-3.5 h-3.5" />
      case 'chapter':
        return <FolderOpen className="w-3.5 h-3.5" />
      case 'act':
        return <BookOpen className="w-3.5 h-3.5" />
      case 'book':
        return <Library className="w-3.5 h-3.5" />
    }
  }

  const getTabColor = (type: TabType) => {
    switch (type) {
      case 'scene':
        return 'text-purple-400'
      case 'chapter':
        return 'text-yellow-400'
      case 'act':
        return 'text-green-400'
      case 'book':
        return 'text-blue-400'
    }
  }

  const handleClose = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation()
    closeTab(tabId)
  }

  return (
    <div className="flex items-center bg-gray-950 border-b border-gray-800 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm border-r border-gray-800 min-w-[120px] max-w-[200px] transition-colors ${
              isActive
                ? 'bg-gray-900 text-white'
                : 'bg-gray-950 text-gray-400 hover:bg-gray-900 hover:text-gray-200'
            }`}
          >
            <span className={getTabColor(tab.nodeType)}>{getTabIcon(tab.nodeType)}</span>
            <span className="flex-1 truncate text-left">{tab.title}</span>
            {tab.isDirty && <span className="w-2 h-2 rounded-full bg-blue-500" title="Unsaved changes" />}
            <button
              onClick={(e) => handleClose(e, tab.id)}
              className="p-0.5 rounded hover:bg-gray-700 transition-colors"
              title="Close tab"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </button>
        )
      })}
    </div>
  )
}
