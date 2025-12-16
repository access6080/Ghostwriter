import { X, FileText, FolderOpen, BookOpen, Library, ScrollText } from 'lucide-react'
import { useEditorStore, TabType } from './editor-store'

export function EditorTabs() {
  const { tabs, activeTabId, setActiveTab, closeTab } = useEditorStore()

  if (tabs.length === 0) {
    return null
  }

  const getTabIcon = (type: TabType, contentType?: 'prose' | 'description') => {
    // Description tabs get a special icon
    if (contentType === 'description') {
      return <ScrollText className="w-3.5 h-3.5" />
    }
    
    switch (type) {
      case 'scene':
        return <FileText className="w-3.5 h-3.5" />
      case 'chapter':
        return <FolderOpen className="w-3.5 h-3.5" />
      case 'act':
        return <BookOpen className="w-3.5 h-3.5" />
      case 'book':
        return <Library className="w-3.5 h-3.5" />
      default:
        return <FileText className="w-3.5 h-3.5" />
    }
  }

  const getTabColor = (type: TabType, contentType?: 'prose' | 'description') => {
    // Description tabs get a purple tint
    if (contentType === 'description') {
      return 'text-purple-400/80'
    }
    
    switch (type) {
      case 'scene':
        return 'text-gold/70'
      case 'chapter':
        return 'text-gold/80'
      case 'act':
        return 'text-gold/90'
      case 'book':
        return 'text-gold'
      default:
        return 'text-gold/70'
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
        const isDescription = tab.contentType === 'description'
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm border-r border-gray-800 min-w-[120px] max-w-[200px] transition-colors ${
              isActive
                ? isDescription
                  ? 'bg-purple-950/30 text-white border-t-2 border-t-purple-500/50'
                  : 'bg-gray-900 text-white'
                : isDescription
                ? 'bg-purple-950/10 text-gray-400 hover:bg-purple-950/20 hover:text-gray-200'
                : 'bg-gray-950 text-gray-400 hover:bg-gray-900 hover:text-gray-200'
            }`}
          >
            <span className={getTabColor(tab.nodeType, tab.contentType)}>{getTabIcon(tab.nodeType, tab.contentType)}</span>
            <span className="flex-1 truncate text-left">
              {tab.title}
              {isDescription && <span className="ml-1 text-xs text-purple-400/60">(desc)</span>}
            </span>
            {tab.isDirty && <span className="w-2 h-2 rounded-full bg-gold" title="Unsaved changes" />}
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
