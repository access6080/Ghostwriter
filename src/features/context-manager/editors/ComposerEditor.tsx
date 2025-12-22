/**
 * Composer Editor (Unified)
 * Single editor where users write prompts naturally with inline @function() calls
 * Run button resolves functions and shows final prompt preview
 * Uses Monaco Editor for VSCode-like autocomplete and IntelliSense
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { Sparkles, Save, Play, Info, User, MapPin, Package, BookOpen, Clock, FileText, Download } from 'lucide-react'
import Editor from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { SavePresetDialog } from '../components/SavePresetDialog'

interface ComposerEditorProps {
  composer: any
  onSave: (updatedComposer: any) => void
  onRun: (composer: any) => Promise<string>
  onSaveAsPreset?: (name: string, description: string, resolvedPrompt: string, temperature: number) => Promise<void>
  codexEntries?: any[]
  scenes?: any[]
}

export function ComposerEditor({ composer, onSave, onRun, onSaveAsPreset, codexEntries = [], scenes = [] }: ComposerEditorProps) {
  const [name, setName] = useState(composer.name || '')
  const [description, setDescription] = useState(composer.description || '')
  const [unifiedPrompt, setUnifiedPrompt] = useState(composer.unifiedPrompt || composer.promptTemplate || '')
  const [temperature, setTemperature] = useState(composer.temperature || 0.7)
  const [hasChanges, setHasChanges] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [resolvedPrompt, setResolvedPrompt] = useState('')
  const [showSaveDialog, setShowSaveDialog] = useState(false)

  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  const monacoRef = useRef<typeof import('monaco-editor') | null>(null)
  const completionProviderRef = useRef<any>(null)
  const hoverProviderRef = useRef<any>(null)
  const decorationsRef = useRef<string[]>([])

  useEffect(() => {
    setName(composer.name || '')
    setDescription(composer.description || '')
    setUnifiedPrompt(composer.unifiedPrompt || composer.promptTemplate || '')
    setTemperature(composer.temperature || 0.7)
    setHasChanges(false)
    setResolvedPrompt('')
  }, [composer])

  // Cleanup providers on unmount
  useEffect(() => {
    return () => {
      if (completionProviderRef.current) {
        completionProviderRef.current.dispose()
      }
      if (hoverProviderRef.current) {
        hoverProviderRef.current.dispose()
      }
    }
  }, [])

  const handleSave = () => {
    const updated = {
      ...composer,
      name,
      description,
      unifiedPrompt,
      temperature,
      updatedAt: new Date().toISOString(),
    }
    onSave(updated)
    setHasChanges(false)
  }

  const handleRun = async () => {
    setIsRunning(true)
    try {
      if (hasChanges) {
        handleSave()
      }
      
      const resolved = await onRun({
        ...composer,
        name,
        unifiedPrompt,
        temperature,
      })
      
      setResolvedPrompt(resolved || 'Resolved prompt will appear here...')
    } catch (error) {
      console.error('Failed to run composer:', error)
      setResolvedPrompt('Error: ' + (error as Error).message)
    } finally {
      setIsRunning(false)
    }
  }

  const handleChange = () => {
    setHasChanges(true)
  }

  const handleSaveAsPreset = async (presetName: string, presetDescription: string) => {
    if (!onSaveAsPreset || !resolvedPrompt) return

    await onSaveAsPreset(presetName, presetDescription, resolvedPrompt, temperature)
  }

  // Update inline decorations showing scene metadata as comments
  const updateSceneDecorations = () => {
    const editor = editorRef.current
    const monaco = monacoRef.current
    if (!editor || !monaco) return

    const model = editor.getModel()
    if (!model) return

    const text = model.getValue()
    const newDecorations: editor.IModelDeltaDecoration[] = []

    // Find all @scene(...) and @beat(...) patterns
    const sceneRegex = /@(scene|beat)\(([^)]+)\)/g
    let match

    while ((match = sceneRegex.exec(text)) !== null) {
      const [fullMatch, , sceneId] = match
      const startIndex = match.index

      // Skip 'current' keyword
      if (sceneId.trim() === 'current') continue

      // Find the scene by ID
      const scene = scenes.find(s => s.id === sceneId.trim())
      if (!scene) continue

      const position = model.getPositionAt(startIndex + fullMatch.length)
      
      // Build comment text with scene metadata
      const commentParts = [scene.title]
      if (scene.parentAct) commentParts.push(scene.parentAct)
      if (scene.parentChapter) commentParts.push(scene.parentChapter)
      const commentText = ` // ${commentParts.join(' > ')}`

      newDecorations.push({
        range: new monaco.Range(
          position.lineNumber,
          position.column,
          position.lineNumber,
          position.column
        ),
        options: {
          after: {
            content: commentText,
            inlineClassName: 'opacity-50 italic ml-2',
            inlineClassNameAffectsLetterSpacing: true,
          },
        },
      })
    }

    // Apply decorations
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations)
  }

  // Update decorations when content or scenes change
  useEffect(() => {
    const timer = setTimeout(() => {
      updateSceneDecorations()
    }, 100)
    return () => clearTimeout(timer)
  }, [unifiedPrompt, scenes, updateSceneDecorations])

  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor, monaco: typeof import('monaco-editor')) => {
    editorRef.current = editor
    monacoRef.current = monaco

    // Register custom language for prompt templates
    monaco.languages.register({ id: 'ghostwriter-prompt' })

    // Define syntax highlighting
    monaco.languages.setMonarchTokensProvider('ghostwriter-prompt', {
      tokenizer: {
        root: [
          [/@\w+/, 'function-name'],
          [/\(/, 'bracket'],
          [/\)/, 'bracket'],
          [/^[A-Z][A-Z\s]+:/, 'section-header'],
        ],
      },
    })

    // Define theme
    monaco.editor.defineTheme('ghostwriter-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'function-name', foreground: 'c084fc', fontStyle: 'bold' }, // purple-400
        { token: 'bracket', foreground: 'fbbf24' }, // gold-400
        { token: 'section-header', foreground: 'facc15', fontStyle: 'bold' }, // yellow-400
      ],
      colors: {
        'editor.background': '#18181b', // zinc-900
        'editor.foreground': '#f4f4f5', // zinc-100
        'editor.lineHighlightBackground': '#27272a', // zinc-800
        'editorCursor.foreground': '#f4f4f5',
        'editorLineNumber.foreground': '#52525b',
        'editorLineNumber.activeForeground': '#a1a1aa',
      },
    })

    monaco.editor.setTheme('ghostwriter-dark')

    // Dispose previous completion provider if it exists
    if (completionProviderRef.current) {
      completionProviderRef.current.dispose()
    }

    // Register autocomplete provider
    completionProviderRef.current = monaco.languages.registerCompletionItemProvider('ghostwriter-prompt', {
      triggerCharacters: ['@', '(', '.'],
      provideCompletionItems: (model, position) => {
        const textUntilPosition = model.getValueInRange({
          startLineNumber: position.lineNumber,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        })

        const word = model.getWordUntilPosition(position)
        
        // Check if we're typing a function name after @
        const functionMatch = textUntilPosition.match(/@(\w*)$/)
        
        let range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        }

        // If we're typing after @, adjust range to include the @ symbol
        if (functionMatch) {
          const atPosition = textUntilPosition.lastIndexOf('@')
          range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: atPosition + 1, // +1 for 1-based indexing
            endColumn: position.column,
          }
        }

        // Check for .state property accessor after @character()
        if (/@character\([^)]*\)\.(\w*)$/.test(textUntilPosition)) {
          const dotMatch = textUntilPosition.match(/\.(\w*)$/)
          if (dotMatch) {
            const dotPosition = textUntilPosition.lastIndexOf('.')
            range = {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: dotPosition + 2, // +2 for 1-based indexing and the dot itself
              endColumn: position.column,
            }
          }

          return {
            suggestions: [
              {
                label: 'state',
                kind: monaco.languages.CompletionItemKind.Property,
                insertText: 'state',
                documentation: 'Include the character\'s current emotional/physical state',
                range,
              },
            ],
          }
        }

        // Trigger @ functions - now filters as you type
        if (textUntilPosition.endsWith('@') || /@\w*$/.test(textUntilPosition)) {
          const allSuggestions = [
            {
              label: '@character',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@character(${1:name})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert character details from codex',
              range,
              filterText: '@character',
              sortText: '1',
            },
            {
              label: '@scene',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@scene(${1:current})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert scene content from manuscript',
              range,
              filterText: '@scene',
              sortText: '2',
            },
            {
              label: '@lookback',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@lookback(${1:1500})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert previous N words from story',
              range,
              filterText: '@lookback',
              sortText: '3',
            },
            {
              label: '@lore',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@lore(${1:topic})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert lore entry from codex',
              range,
              filterText: '@lore',
              sortText: '4',
            },
            {
              label: '@location',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@location(${1:name})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert location details from codex',
              range,
              filterText: '@location',
              sortText: '5',
            },
            {
              label: '@item',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@item(${1:name})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert item details from codex',
              range,
              filterText: '@item',
              sortText: '6',
            },
            {
              label: '@timeline',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@timeline(${1:event})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert timeline of events',
              range,
              filterText: '@timeline',
              sortText: '7',
            },
            {
              label: '@beat',
              kind: monaco.languages.CompletionItemKind.Function,
              insertText: '@beat(${1:current})',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Insert scene beat/outline',
              range,
              filterText: '@beat',
              sortText: '8',
            },
          ]

          // Filter based on what's already typed
          const typedText = functionMatch ? functionMatch[1].toLowerCase() : ''
          const filtered = typedText
            ? allSuggestions.filter(s => s.label.toLowerCase().includes(typedText))
            : allSuggestions

          return { suggestions: filtered }
        }

        // Context-aware suggestions for function arguments
        
        // @character(
        if (/@character\(\s*$/.test(textUntilPosition)) {
          const characters = codexEntries.filter(e => e.type === 'character')
          // Deduplicate by name
          const uniqueCharacters = Array.from(new Map(characters.map(c => [c.name, c])).values())
          return {
            suggestions: uniqueCharacters.map(char => ({
              label: char.name,
              kind: monaco.languages.CompletionItemKind.Value,
              insertText: char.name,
              documentation: char.summary || 'Character from codex',
              range,
            })),
          }
        }

        // @scene(
        if (/@scene\(\s*$/.test(textUntilPosition)) {
          // Deduplicate scenes by ID
          const uniqueScenes = Array.from(new Map(scenes.map(s => [s.id, s])).values())
          return {
            suggestions: [
              {
                label: 'current',
                kind: monaco.languages.CompletionItemKind.Keyword,
                insertText: 'current',
                documentation: 'Current scene being edited',
                range,
              },
              ...uniqueScenes.map(scene => ({
                label: scene.title || scene.id,
                kind: monaco.languages.CompletionItemKind.Value,
                insertText: scene.id,
                documentation: scene.summary || 'Scene from manuscript',
                range,
              })),
            ],
          }
        }

        // @beat(
        if (/@beat\(\s*$/.test(textUntilPosition)) {
          // Deduplicate scenes by ID
          const uniqueScenes = Array.from(new Map(scenes.map(s => [s.id, s])).values())
          return {
            suggestions: [
              {
                label: 'current',
                kind: monaco.languages.CompletionItemKind.Keyword,
                insertText: 'current',
                documentation: 'Current scene beat',
                range,
              },
              ...uniqueScenes.map(scene => ({
                label: scene.title || scene.id,
                kind: monaco.languages.CompletionItemKind.Value,
                insertText: scene.id,
                documentation: scene.beat || scene.summary || 'Scene from manuscript',
                range,
              })),
            ],
          }
        }

        // @location(
        if (/@location\(\s*$/.test(textUntilPosition)) {
          const locations = codexEntries.filter(e => e.type === 'location')
          // Deduplicate by name
          const uniqueLocations = Array.from(new Map(locations.map(l => [l.name, l])).values())
          return {
            suggestions: uniqueLocations.map(loc => ({
              label: loc.name,
              kind: monaco.languages.CompletionItemKind.Value,
              insertText: loc.name,
              documentation: loc.summary || 'Location from codex',
              range,
            })),
          }
        }

        // @item(
        if (/@item\(\s*$/.test(textUntilPosition)) {
          const items = codexEntries.filter(e => e.type === 'item')
          // Deduplicate by name
          const uniqueItems = Array.from(new Map(items.map(i => [i.name, i])).values())
          return {
            suggestions: uniqueItems.map(item => ({
              label: item.name,
              kind: monaco.languages.CompletionItemKind.Value,
              insertText: item.name,
              documentation: item.summary || 'Item from codex',
              range,
            })),
          }
        }

        // @lore(
        if (/@lore\(\s*$/.test(textUntilPosition)) {
          const lore = codexEntries.filter(e => e.type === 'lore')
          // Deduplicate by name
          const uniqueLore = Array.from(new Map(lore.map(l => [l.name, l])).values())
          return {
            suggestions: uniqueLore.map(entry => ({
              label: entry.name,
              kind: monaco.languages.CompletionItemKind.Value,
              insertText: entry.name,
              documentation: entry.summary || 'Lore from codex',
              range,
            })),
          }
        }

        return { suggestions: [] }
      },
    })

    // Dispose previous hover provider if it exists
    if (hoverProviderRef.current) {
      hoverProviderRef.current.dispose()
    }

    // Register hover provider for scene/beat metadata
    hoverProviderRef.current = monaco.languages.registerHoverProvider('ghostwriter-prompt', {
      provideHover: (model, position) => {
        const line = model.getLineContent(position.lineNumber)
        const column = position.column

        // Check for .state property accessor
        const stateMatch = /@character\([^)]*\)\.state/.exec(line)
        if (stateMatch) {
          const stateStart = stateMatch.index + stateMatch[0].length - 5 // position of "state"
          const stateEnd = stateMatch.index + stateMatch[0].length + 1
          if (column >= stateStart && column <= stateEnd) {
            return {
              range: new monaco.Range(position.lineNumber, stateStart, position.lineNumber, stateEnd),
              contents: [
                { value: '**Character State**' },
                { value: '🎭 Includes the character\'s current emotional and physical state' },
                { value: 'Provides context about how the character is feeling and their condition.' }
              ]
            }
          }
        }

        // Match all function patterns on this line
        const allFunctionsRegex = /@(\w+)\(([^)]*)\)/g
        let match

        while ((match = allFunctionsRegex.exec(line)) !== null) {
          const [fullMatch, funcName, args] = match
          const matchStart = match.index + 1 // 1-indexed
          const matchEnd = matchStart + fullMatch.length

          // Check if cursor is within this match
          if (column >= matchStart && column <= matchEnd) {
            const trimmedArgs = args.trim()

            // Handle each function type
            switch (funcName) {
              case 'scene':
              case 'beat': {
                if (trimmedArgs === 'current') {
                  return {
                    range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                    contents: [
                      { value: '**Current Scene**' },
                      { value: 'References the currently active scene in the editor.' }
                    ]
                  }
                }

                const scene = scenes.find(s => s.id === trimmedArgs)
                if (scene) {
                  const contents: any[] = [{ value: `**${scene.title}**` }]

                  const pathParts = []
                  if (scene.parentAct) pathParts.push(scene.parentAct)
                  if (scene.parentChapter) pathParts.push(scene.parentChapter)
                  if (pathParts.length > 0) {
                    contents.push({ value: `📍 ${pathParts.join(' → ')}` })
                  }

                  if (funcName === 'beat' && scene.beat) {
                    contents.push({ value: `**Beat:** ${scene.beat}` })
                  }

                  if (scene.wordCount) {
                    contents.push({ value: `📝 ${scene.wordCount.toLocaleString()} words` })
                  }

                  return {
                    range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                    contents
                  }
                }
                break
              }

              case 'character': {
                const character = codexEntries.find(e => e.type === 'character' && e.name.toLowerCase() === trimmedArgs.toLowerCase())
                if (character) {
                  const contents: any[] = [
                    { value: `**${character.name}**` },
                    { value: `👤 Character` }
                  ]
                  if (character.summary) {
                    contents.push({ value: character.summary })
                  }
                  return {
                    range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                    contents
                  }
                }
                break
              }

              case 'location': {
                const location = codexEntries.find(e => e.type === 'location' && e.name.toLowerCase() === trimmedArgs.toLowerCase())
                if (location) {
                  const contents: any[] = [
                    { value: `**${location.name}**` },
                    { value: `📍 Location` }
                  ]
                  if (location.summary) {
                    contents.push({ value: location.summary })
                  }
                  return {
                    range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                    contents
                  }
                }
                break
              }

              case 'item': {
                const item = codexEntries.find(e => e.type === 'item' && e.name.toLowerCase() === trimmedArgs.toLowerCase())
                if (item) {
                  const contents: any[] = [
                    { value: `**${item.name}**` },
                    { value: `📦 Item` }
                  ]
                  if (item.summary) {
                    contents.push({ value: item.summary })
                  }
                  return {
                    range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                    contents
                  }
                }
                break
              }

              case 'lore': {
                const loreEntry = codexEntries.find(e => e.type === 'lore' && e.name.toLowerCase().includes(trimmedArgs.toLowerCase()))
                if (loreEntry) {
                  const contents: any[] = [
                    { value: `**${loreEntry.name}**` },
                    { value: `📖 Lore` }
                  ]
                  if (loreEntry.summary) {
                    contents.push({ value: loreEntry.summary })
                  }
                  return {
                    range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                    contents
                  }
                }
                break
              }

              case 'lookback': {
                const wordCount = parseInt(trimmedArgs) || 1500
                return {
                  range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                  contents: [
                    { value: '**Lookback Context**' },
                    { value: `⏮️ Retrieves the previous **${wordCount.toLocaleString()}** words from earlier scenes` },
                    { value: 'Maintains narrative continuity and context from what came before.' }
                  ]
                }
              }

              case 'timeline': {
                return {
                  range: new monaco.Range(position.lineNumber, matchStart, position.lineNumber, matchEnd),
                  contents: [
                    { value: '**Timeline Context**' },
                    { value: `⏰ Retrieves timeline events matching: **${trimmedArgs || 'all'}**` },
                    { value: 'Provides chronological context of story events.' }
                  ]
                }
              }
            }
          }
        }

        return null
      }
    })

    // Initial decoration update
    setTimeout(() => updateSceneDecorations(), 100)
  }

  const highlightSyntax = (text: string) => {
    return text
      .replace(/(@\w+)\(([^)]*)\)/g, '<span class="text-purple-400 font-semibold">$1</span>(<span class="text-gold-400">$2</span>)')
      .replace(/^([A-Z][A-Z\s]+):$/gm, '<span class="text-yellow-400 font-bold">$&</span>')
  }

  const insertFunction = (func: string) => {
    const editor = editorRef.current
    if (!editor) return

    const selection = editor.getSelection()
    if (!selection) return

    const id = { major: 1, minor: 1 }
    const op = {
      identifier: id,
      range: selection,
      text: func,
      forceMoveMarkers: true,
    }
    editor.executeEdits('insert-function', [op])
    editor.focus()
    handleChange()
  }

  return (
    <div className="h-full flex flex-col bg-zinc-900">
      <div className="flex-0 px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <div className="flex-1">
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); handleChange() }}
              className="text-lg font-semibold text-zinc-100 bg-transparent border-none focus:outline-none focus:ring-0 px-0"
              placeholder="Composer Name"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => { setDescription(e.target.value); handleChange() }}
              className="text-sm text-zinc-500 bg-transparent border-none focus:outline-none focus:ring-0 px-0 w-full"
              placeholder="Description"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {resolvedPrompt && onSaveAsPreset && (
            <button
              onClick={() => setShowSaveDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white rounded-md text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Save As Preset
            </button>
          )}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${isRunning ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-600 text-white'}`}
          >
            <Play className="w-4 h-4" />
            {isRunning ? 'Running...' : 'Run'}
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${hasChanges ? 'bg-purple-500 hover:bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}
          >
            <Save className="w-4 h-4" />
            {hasChanges ? 'Save' : 'Saved'}
          </button>
        </div>
      </div>

      <div className="flex-shrink-0 px-6 py-3 bg-zinc-900/50 border-b border-zinc-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-zinc-500 font-medium">Quick Insert:</span>
          <div className="flex gap-1">
            <button onClick={() => insertFunction('@character(name)')} className="px-2 py-1 text-xs bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded border border-purple-500/20 transition-colors flex items-center gap-1">
              <User className="w-3 h-3" />@character
            </button>
            <button onClick={() => insertFunction('@character(name).state')} className="px-2 py-1 text-xs bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded border border-purple-500/20 transition-colors">.state</button>
          </div>
          <button onClick={() => insertFunction('@scene(current)')} className="px-2 py-1 text-xs bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded border border-blue-500/20 transition-colors flex items-center gap-1">
            <FileText className="w-3 h-3" />@scene
          </button>
          <button onClick={() => insertFunction('@lookback(1500)')} className="px-2 py-1 text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded border border-emerald-500/20 transition-colors flex items-center gap-1">
            <Clock className="w-3 h-3" />@lookback
          </button>
          <button onClick={() => insertFunction('@lore(topic)')} className="px-2 py-1 text-xs bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 rounded border border-gold-500/20 transition-colors flex items-center gap-1">
            <BookOpen className="w-3 h-3" />@lore
          </button>
          <button onClick={() => insertFunction('@location(name)')} className="px-2 py-1 text-xs bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 rounded border border-gold-500/20 transition-colors flex items-center gap-1">
            <MapPin className="w-3 h-3" />@location
          </button>
          <button onClick={() => insertFunction('@item(name)')} className="px-2 py-1 text-xs bg-gold-500/10 hover:bg-gold-500/20 text-gold-400 rounded border border-gold-500/20 transition-colors flex items-center gap-1">
            <Package className="w-3 h-3" />@item
          </button>
          <div className="ml-auto flex items-center gap-2">
            <label className="text-xs text-zinc-500">Temperature:</label>
            <input type="range" min="0" max="2" step="0.1" value={temperature} onChange={(e) => { setTemperature(parseFloat(e.target.value)); handleChange() }} className="w-24" />
            <span className="text-xs text-zinc-400 w-8">{temperature.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        <div className={`${resolvedPrompt ? 'w-1/2' : 'w-full'} border-r border-zinc-800 flex flex-col`}>
          <div className="px-6 py-3 bg-zinc-900/50 border-b border-zinc-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Prompt with Context Functions</h3>
            <Info className="w-3.5 h-3.5 text-zinc-500" title="Write your prompt naturally and use @functions to insert dynamic context" />
          </div>
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language="ghostwriter-prompt"
              value={unifiedPrompt}
              onChange={(value) => {
                setUnifiedPrompt(value || '')
                handleChange()
              }}
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                lineNumbers: 'on',
                fontSize: 14,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                wordWrap: 'on',
                wrappingStrategy: 'advanced',
                scrollBeyondLastLine: false,
                padding: { top: 16, bottom: 16 },
                suggestOnTriggerCharacters: true,
                quickSuggestions: {
                  other: true,
                  comments: false,
                  strings: false,
                },
                acceptSuggestionOnCommitCharacter: true,
                acceptSuggestionOnEnter: 'on',
                tabCompletion: 'on',
                snippetSuggestions: 'inline',
              }}
            />
          </div>
        </div>

        {resolvedPrompt && (
          <div className="w-1/2 flex flex-col bg-zinc-950/50">
            <div className="px-6 py-3 bg-zinc-900/50 border-b border-zinc-800 flex items-center gap-2">
              <Play className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-zinc-100">Final Prompt (Ready for AI)</h3>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
              <pre className="font-mono text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">{resolvedPrompt}</pre>
            </div>
          </div>
        )}
      </div>

      <SavePresetDialog
        isOpen={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        onSave={handleSaveAsPreset}
        defaultName={name}
      />
    </div>
  )
}
