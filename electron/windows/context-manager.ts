/**
 * Context Manager Window
 * Separate window for AI prompt management, context building, and generation
 */

import { BrowserWindow } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let contextManagerWindow: BrowserWindow | null = null

export interface ContextManagerWindowOptions {
  parent?: BrowserWindow
  devServerUrl?: string
  rendererDist: string
}

/**
 * Create or focus the Context Manager window
 */
export function createContextManagerWindow(options: ContextManagerWindowOptions): BrowserWindow {
  // If window already exists, focus it
  if (contextManagerWindow && !contextManagerWindow.isDestroyed()) {
    contextManagerWindow.focus()
    return contextManagerWindow
  }

  const isMac = process.platform === 'darwin'

  contextManagerWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: isMac ? 'hiddenInset' : 'hidden',
    titleBarOverlay: !isMac ? {
      color: '#1e1e1e',
      symbolColor: '#e0e0e0',
      height: 32
    } : undefined,
    trafficLightPosition: isMac ? { x: 12, y: 12 } : undefined,
    backgroundColor: '#1e1e1e',
    show: false, // Don't show until ready
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  })

  // Load the renderer
  if (options.devServerUrl) {
    contextManagerWindow.loadURL(`${options.devServerUrl}#/context-manager`)
  } else {
    contextManagerWindow.loadFile(path.join(options.rendererDist, 'index.html'), {
      hash: '/context-manager'
    })
  }

  // Show when ready
  contextManagerWindow.once('ready-to-show', () => {
    contextManagerWindow?.show()
  })

  // Handle window close
  contextManagerWindow.on('closed', () => {
    contextManagerWindow = null
  })

  // Prevent navigation
  contextManagerWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault()
  })

  return contextManagerWindow
}

/**
 * Get the existing Context Manager window (if open)
 */
export function getContextManagerWindow(): BrowserWindow | null {
  if (contextManagerWindow && !contextManagerWindow.isDestroyed()) {
    return contextManagerWindow
  }
  return null
}

/**
 * Close the Context Manager window
 */
export function closeContextManagerWindow(): void {
  if (contextManagerWindow && !contextManagerWindow.isDestroyed()) {
    contextManagerWindow.close()
  }
  contextManagerWindow = null
}

/**
 * Send a message to the Context Manager window
 */
export function sendToContextManager(channel: string, data: any): void {
  const window = getContextManagerWindow()
  if (window && !window.isDestroyed()) {
    window.webContents.send(channel, data)
  }
}

/**
 * Check if the Context Manager window is open
 */
export function isContextManagerOpen(): boolean {
  return contextManagerWindow !== null && !contextManagerWindow.isDestroyed()
}
