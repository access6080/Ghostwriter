import { useState, useEffect } from 'react'
import { X, Minus, Square, Settings, Sparkles } from 'lucide-react'
import { useProjectStore } from '../../stores/project'

const isMac = (window.ghostwriter as any)?.platform === 'darwin'

export function CustomTitleBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const [isMaximized, setIsMaximized] = useState(false)
  const { currentProject, filePath } = useProjectStore()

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
      await window.ghostwriter.contextManager.open({
        projectId: filePath,
      })
    } catch (error) {
      console.error('Failed to open Context Manager:', error)
    }
  }

  return (
    <div
      className="flex items-center h-10 px-3 bg-obsidian-950/80 backdrop-blur-md"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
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
            <button
              onClick={handleOpenContextManager}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10 rounded transition-colors"
              title="Open Context Manager"
            >
              <Sparkles className="w-4 h-4" />
              <span>Context Manager</span>
            </button>
          )}
        </div>
      )}

      {/* App Title - Center */}
      <div className="flex-1 text-center text-sm text-obsidian-400 font-medium select-none">
        Ghostwriter
      </div>

      {/* Right side buttons - macOS */}
      {isMac && (
        <div className="flex items-center gap-2 mr-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
          {currentProject && (
            <button
              onClick={handleOpenContextManager}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10 rounded transition-colors"
              title="Open Context Manager"
            >
              <Sparkles className="w-4 h-4" />
              <span>Context Manager</span>
            </button>
          )}
          
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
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
