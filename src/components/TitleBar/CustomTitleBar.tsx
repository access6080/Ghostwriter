import { useState, useEffect } from 'react'
import { X, Minus, Square, Settings } from 'lucide-react'

const isMac = (window.ghostwriter as any)?.platform === 'darwin'

export function CustomTitleBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const [isMaximized, setIsMaximized] = useState(false)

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
    ;(window.ghostwriter as any)?.window.close()
  }

  return (
    <div
      className="flex items-center h-10 px-3 bg-obsidian-950/80 backdrop-blur-md border-b border-obsidian-900/50"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
      {/* Settings Button - Left on Windows, Right on macOS */}
      {!isMac && (
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors"
          style={{ WebkitAppRegion: 'no-drag' } as any}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      )}

      {/* App Title - Center */}
      <div className="flex-1 text-center text-sm text-obsidian-400 font-medium select-none">
        Ghostwriter
      </div>

      {/* Settings Button - Right on macOS */}
      {isMac && (
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-gold-400 hover:text-gold-300 hover:bg-gold-500/10 rounded transition-colors mr-2"
          style={{ WebkitAppRegion: 'no-drag' } as any}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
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
