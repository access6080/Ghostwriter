import { useState, useEffect } from 'react'
import { X, Minus, Square, Settings, Sparkles, Maximize2, Minimize2, Search } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { useUIStore } from '../../stores/ui'

const isMac = (window.ghostwriter as any)?.platform === 'darwin'

interface CustomTitleBarProps {
  onOpenSettings: () => void
  onOpenSearch: () => void
}

export function CustomTitleBar({ onOpenSettings, onOpenSearch }: CustomTitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false)
  const { currentProject, filePath } = useProjectStore()
  const { isFocusMode, toggleFocusMode } = useUIStore()

  useEffect(() => {
    checkMaximized()
  }, [])

  const checkMaximized = async () => {
    const maximized = await (window.ghostwriter as any)?.window.isMaximized()
    setIsMaximized(maximized)
  }

  const handleMinimize = () => {
    ;(window.ghostwriter as any)?.window.minimize()
  }

  const handleMaximize = async () => {
    await (window.ghostwriter as any)?.window.maximize()
    checkMaximized()
  }

  const handleClose = () => {
    (window.ghostwriter as any)?.window.close()
  }

  const handleOpenContextManager = async () => {
    if (!currentProject || !filePath) {
      alert('Please open a project first')
      return
    }

    try {
      await (window.ghostwriter as any).contextManager.open({
        projectId: filePath,
      })
    } catch (error) {
      console.error('Failed to open Context Manager:', error)
    }
  }

  return (
    <div
      className="flex items-center h-10 bg-obsidian-950/80 backdrop-blur-md"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
      {/* macOS: Add left padding to avoid traffic lights */}
      {isMac && <div className="w-20" />}
      
      {/* Left side buttons */}
      {!isMac && (
        <div className="flex items-center gap-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
          
          {currentProject && (
            <>
              <button
                onClick={handleOpenContextManager}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10 rounded transition-colors"
                title="Open Context Manager"
              >
                <Sparkles className="w-4 h-4" />
                <span>Context Manager</span>
              </button>
              
              <button
                onClick={onOpenSearch}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 hover:text-gold-400 hover:bg-gold-500/10 rounded transition-colors"
                title="Search Lore (Cmd+K)"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
              
              <button
                onClick={toggleFocusMode}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded transition-colors ${
                  isFocusMode
                    ? 'text-purple-400 bg-purple-500/20 hover:bg-purple-500/30'
                    : 'text-gray-400 hover:text-purple-400 hover:bg-purple-500/10'
                }`}
                title={isFocusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
              >
                {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>Focus</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* App Title - Center */}
      <div className="flex-1 text-center text-sm text-obsidian-400 font-medium select-none">
        Ghostwriter
      </div>

      {/* Right side buttons - macOS */}
      {isMac && (
        <div className="flex items-center gap-1 mr-3" style={{ WebkitAppRegion: 'no-drag' } as any}>
          {currentProject && (
            <>
              <button
                onClick={onOpenSearch}
                className="flex items-center gap-1 px-2 py-1.5 text-sm text-gray-400 hover:text-gold-400 hover:bg-gold-500/10 rounded transition-colors"
                title="Search Lore (Cmd+K)"
              >
                <Search className="w-4 h-4" />
              </button>
              
              <button
                onClick={toggleFocusMode}
                className={`flex items-center gap-1 px-2 py-1.5 text-sm rounded transition-colors ${
                  isFocusMode
                    ? 'text-purple-400 bg-purple-500/20 hover:bg-purple-500/30'
                    : 'text-gray-400 hover:text-purple-400 hover:bg-purple-500/10'
                }`}
                title={isFocusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
              >
                {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              
              <button
                onClick={handleOpenContextManager}
                className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-yellow-500/10 rounded transition-colors"
                title="Open Context Manager"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </>
          )}
          
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-2 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Window Controls - Only show on Windows */}
      {!isMac && (
        <div
          className="flex items-center gap-1"
          style={{ WebkitAppRegion: 'no-drag' } as any}
        >
          <button
            onClick={handleMinimize}
            className="p-2 hover:bg-obsidian-800 transition-colors rounded"
            title="Minimize"
          >
            <Minus className="w-4 h-4 text-obsidian-300" />
          </button>
          <button
            onClick={handleMaximize}
            className="p-2 hover:bg-obsidian-800 transition-colors rounded"
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            <Square className="w-3.5 h-3.5 text-obsidian-300" />
          </button>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-red-600 hover:text-white transition-colors rounded"
            title="Close"
          >
            <X className="w-4 h-4 text-obsidian-300" />
          </button>
        </div>
      )}
    </div>
  )
}