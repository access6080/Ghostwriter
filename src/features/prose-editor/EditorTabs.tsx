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
    <div className="shrink-0 flex items-center bg-[#09090B] border-b border-zinc-800/50 overflow-x-auto backdrop-blur-sm">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId
        const isDescription = tab.contentType === 'description'
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm border-r border-zinc-800/30 min-w-[120px] max-w-[200px] transition-all ${
              isActive
                ? isDescription
                  ? 'bg-purple-500/10 text-white border-t-2 border-t-purple-500/50 backdrop-blur-md'
                  : 'bg-zinc-900/50 text-white border-t-2 border-t-gold-500/50 backdrop-blur-md'
                : isDescription
                ? 'bg-transparent text-zinc-500 hover:bg-purple-500/5 hover:text-zinc-300'
                : 'bg-transparent text-zinc-500 hover:bg-zinc-900/30 hover:text-zinc-300'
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
