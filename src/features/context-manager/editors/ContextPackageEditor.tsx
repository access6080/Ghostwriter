/**
 * Context Package Editor
 * Interactive editor for building context packages with natural language
 * Supports special syntax highlighting for functions like @summarize, @character, @lore
 */

import { useState, useRef, useEffect } from 'react'
import { Sparkles, Save, Info } from 'lucide-react'
import { motion } from 'framer-motion'

interface ContextPackageEditorProps {
  value: string
  onChange: (value: string) => void
  onSave: () => void
  isSaving?: boolean
  packageName: string
}

export function ContextPackageEditor({
  value,
  onChange,
  onSave,
  isSaving = false,
  packageName
}: ContextPackageEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [highlightedContent, setHighlightedContent] = useState('')

  // Parse and highlight special syntax
  useEffect(() => {
    const highlighted = highlightSyntax(value)
    setHighlightedContent(highlighted)
  }, [value])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = (e.currentTarget as HTMLTextAreaElement).selectionStart
      const end = (e.currentTarget as HTMLTextAreaElement).selectionEnd
      const newValue = value.substring(0, start) + '  ' + value.substring(end)
      onChange(newValue)
      
      // Set cursor position after inserted spaces
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2
        }
      }, 0)
    }

    // Cmd+S / Ctrl+S to save
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault()
      onSave()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/50 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-medium text-zinc-100">Context Package</h3>
          <span className="text-xs text-zinc-500">• {packageName}</span>
        </div>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 disabled:opacity-50 text-purple-400 rounded-md text-xs font-medium transition-colors flex items-center gap-2"
        >
          <Save className="w-3.5 h-3.5" />
          {isSaving ? 'Saving...' : 'Save Package'}
        </button>
      </div>

      {/* Info Banner */}
      <div className="px-4 py-2 bg-purple-500/10 border-b border-purple-500/20 flex items-start gap-2">
        <Info className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-purple-300/80">
          <p className="font-medium mb-1">Context Package Syntax:</p>
          <p className="text-purple-300/60">
            Use <code className="px-1 py-0.5 bg-purple-500/20 rounded text-purple-300">@summarize(scene_name)</code> to summarize a scene,{' '}
            <code className="px-1 py-0.5 bg-purple-500/20 rounded text-purple-300">@character(name)</code> for character info,{' '}
            <code className="px-1 py-0.5 bg-purple-500/20 rounded text-purple-300">@lore(topic)</code> for lore entries,{' '}
            <code className="px-1 py-0.5 bg-purple-500/20 rounded text-purple-300">@location(name)</code> for location details
          </p>
        </div>
      </div>

      {/* Editor Container with Syntax Highlighting */}
      <div className="flex-1 relative overflow-hidden">
        {/* Highlighted Background Layer */}
        <div 
          className="absolute inset-0 p-4 font-mono text-sm text-transparent pointer-events-none whitespace-pre-wrap break-words overflow-auto"
          dangerouslySetInnerHTML={{ __html: highlightedContent }}
        />
        
        {/* Editable Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="absolute inset-0 w-full h-full p-4 bg-transparent font-mono text-sm text-zinc-300 resize-none focus:outline-none caret-purple-400"
          style={{ 
            caretColor: '#c084fc',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 0 #d4d4d8', // Makes text visible with transparency trick
          }}
          placeholder="Describe what context you want to include...&#10;&#10;Example:&#10;Include @character(protagonist) current state and recent actions.&#10;@summarize(previous_scene) to maintain continuity.&#10;Include @lore(magic_system) if spells are mentioned in the beat."
          spellCheck={false}
        />
      </div>

      {/* Function Reference Panel */}
      <div className="border-t border-zinc-800 bg-zinc-900/30">
        <div className="p-4 grid grid-cols-2 gap-3 text-xs">
          <FunctionHelp
            name="@summarize"
            args="scene_id | scene_title"
            description="Get a summary of a specific scene"
          />
          <FunctionHelp
            name="@character"
            args="character_name"
            description="Retrieve character traits and current state"
          />
          <FunctionHelp
            name="@lore"
            args="topic | keyword"
            description="Search lore entries by topic"
          />
          <FunctionHelp
            name="@location"
            args="location_name"
            description="Get location details and current state"
          />
          <FunctionHelp
            name="@item"
            args="item_name"
            description="Retrieve item properties and location"
          />
          <FunctionHelp
            name="@lookback"
            args="word_count"
            description="Include previous N words of prose"
          />
        </div>
      </div>
    </div>
  )
}

// Syntax highlighting function
function highlightSyntax(text: string): string {
  let highlighted = text
  
  // Highlight function calls: @function(args)
  highlighted = highlighted.replace(
    /@(\w+)\(([^)]*)\)/g,
    '<span style="color: #c084fc;">@<span style="color: #a78bfa;">$1</span>(<span style="color: #fbbf24;">$2</span>)</span>'
  )
  
  // Highlight standalone keywords
  highlighted = highlighted.replace(
    /\b(include|exclude|if|when|focus on|ignore)\b/gi,
    '<span style="color: #60a5fa;">$1</span>'
  )
  
  return highlighted
}

// Helper component for function reference
interface FunctionHelpProps {
  name: string
  args: string
  description: string
}

function FunctionHelp({ name, args, description }: FunctionHelpProps) {
  return (
    <div className="p-2 bg-zinc-800/50 rounded border border-zinc-700/50">
      <div className="font-mono text-purple-400">
        {name}<span className="text-zinc-500">(</span>
        <span className="text-yellow-400">{args}</span>
        <span className="text-zinc-500">)</span>
      </div>
      <p className="text-zinc-400 mt-1">{description}</p>
    </div>
  )
}
