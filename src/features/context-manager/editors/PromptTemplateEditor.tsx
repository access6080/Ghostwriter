/**
 * Prompt Template Editor
 * Interactive editor for building prompt templates with variable syntax
 * Highlights template variables like {{CONTEXT}}, {{BEAT}}, {{STYLE}}
 */

import { useState, useRef, useEffect } from 'react'
import { FileText, Save, Info, Thermometer } from 'lucide-react'

interface PromptTemplateEditorProps {
  value: string
  onChange: (value: string) => void
  temperature: number
  onTemperatureChange: (temp: number) => void
  onSave: () => void
  isSaving?: boolean
  presetName: string
}

export function PromptTemplateEditor({
  value,
  onChange,
  temperature,
  onTemperatureChange,
  onSave,
  isSaving = false,
  presetName
}: PromptTemplateEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [highlightedContent, setHighlightedContent] = useState('')

  // Parse and highlight template variables
  useEffect(() => {
    const highlighted = highlightTemplate(value)
    setHighlightedContent(highlighted)
  }, [value])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = (e.currentTarget as HTMLTextAreaElement).selectionStart
      const end = (e.currentTarget as HTMLTextAreaElement).selectionEnd
      const newValue = value.substring(0, start) + '  ' + value.substring(end)
      onChange(newValue)
      
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2
        }
      }, 0)
    }

    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault()
      onSave()
    }
  }

  // Insert variable at cursor
  const insertVariable = (variable: string) => {
    if (!textareaRef.current) return
    
    const start = textareaRef.current.selectionStart
    const end = textareaRef.current.selectionEnd
    const newValue = value.substring(0, start) + `{{${variable}}}` + value.substring(end)
    onChange(newValue)
    
    setTimeout(() => {
      if (textareaRef.current) {
        const newPos = start + variable.length + 4
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = newPos
        textareaRef.current.focus()
      }
    }, 0)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/50 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-gold-400" />
          <h3 className="text-sm font-medium text-zinc-100">Prompt Template</h3>
          <span className="text-xs text-zinc-500">• {presetName}</span>
        </div>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="px-3 py-1.5 bg-gold-500/20 hover:bg-gold-500/30 disabled:opacity-50 text-gold-400 rounded-md text-xs font-medium transition-colors flex items-center gap-2"
        >
          <Save className="w-3.5 h-3.5" />
          {isSaving ? 'Saving...' : 'Save Template'}
        </button>
      </div>

      {/* Info Banner */}
      <div className="px-4 py-2 bg-gold-500/10 border-b border-gold-500/20 flex items-start gap-2">
        <Info className="w-4 h-4 text-gold-400 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-gold-300/80">
          <p className="font-medium mb-1">Template Variables:</p>
          <p className="text-gold-300/60">
            Use <code className="px-1 py-0.5 bg-gold-500/20 rounded text-gold-300">{'{{CONTEXT}}'}</code> for the built context,{' '}
            <code className="px-1 py-0.5 bg-gold-500/20 rounded text-gold-300">{'{{BEAT}}'}</code> for the scene beat,{' '}
            <code className="px-1 py-0.5 bg-gold-500/20 rounded text-gold-300">{'{{SCENE_DESC}}'}</code> for scene description
          </p>
        </div>
      </div>

      {/* Temperature Control */}
      <div className="px-4 py-3 bg-zinc-900/30 border-b border-zinc-800 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-zinc-400" />
          <span className="text-xs text-zinc-400 font-medium">Temperature:</span>
        </div>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={temperature}
          onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
          className="flex-1 h-1.5 bg-zinc-700 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(temperature / 2) * 100}%, #3f3f46 ${(temperature / 2) * 100}%, #3f3f46 100%)`
          }}
        />
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-zinc-300 min-w-[3ch]">{temperature.toFixed(1)}</span>
          <span className="text-xs text-zinc-500">
            {temperature < 0.3 ? '(Focused)' : temperature < 0.7 ? '(Balanced)' : temperature < 1.2 ? '(Creative)' : '(Chaotic)'}
          </span>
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
          className="absolute inset-0 w-full h-full p-4 bg-transparent font-mono text-sm text-zinc-300 resize-none focus:outline-none caret-gold-400"
          style={{ 
            caretColor: '#fbbf24',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 0 #d4d4d8',
          }}
          placeholder="You are a bestselling novelist.&#10;&#10;CONTEXT:&#10;{{CONTEXT}}&#10;&#10;TASK:&#10;Expand the following beat into a vivid scene. Show, don't tell.&#10;&#10;BEAT:&#10;{{BEAT}}"
          spellCheck={false}
        />
      </div>

      {/* Variable Quick Insert Panel */}
      <div className="border-t border-zinc-800 bg-zinc-900/30">
        <div className="px-4 py-3">
          <div className="text-xs text-zinc-400 mb-2 font-medium">Quick Insert Variables:</div>
          <div className="flex flex-wrap gap-2">
            <VariableButton name="CONTEXT" onClick={() => insertVariable('CONTEXT')} />
            <VariableButton name="BEAT" onClick={() => insertVariable('BEAT')} />
            <VariableButton name="SCENE_DESC" onClick={() => insertVariable('SCENE_DESC')} />
            <VariableButton name="SCENE_TITLE" onClick={() => insertVariable('SCENE_TITLE')} />
            <VariableButton name="CHAPTER_TITLE" onClick={() => insertVariable('CHAPTER_TITLE')} />
            <VariableButton name="PREVIOUS_PROSE" onClick={() => insertVariable('PREVIOUS_PROSE')} />
            <VariableButton name="STYLE" onClick={() => insertVariable('STYLE')} />
            <VariableButton name="TONE" onClick={() => insertVariable('TONE')} />
          </div>
        </div>
      </div>
    </div>
  )
}

// Syntax highlighting for template variables
function highlightTemplate(text: string): string {
  let highlighted = text
  
  // Highlight template variables: {{VARIABLE}}
  highlighted = highlighted.replace(
    /\{\{([A-Z_]+)\}\}/g,
    '<span style="color: #fbbf24; font-weight: 600;">{{<span style="color: #f59e0b;">$1</span>}}</span>'
  )
  
  // Highlight section headers (all caps lines)
  highlighted = highlighted.replace(
    /^([A-Z\s]+):$/gm,
    '<span style="color: #60a5fa; font-weight: 600;">$1:</span>'
  )
  
  return highlighted
}

// Variable button component
interface VariableButtonProps {
  name: string
  onClick: () => void
}

function VariableButton({ name, onClick }: VariableButtonProps) {
  return (
    <button
      onClick={onClick}
      className="px-2 py-1 bg-zinc-800/50 hover:bg-gold-500/20 border border-zinc-700/50 hover:border-gold-500/30 rounded text-xs font-mono text-gold-400/80 hover:text-gold-400 transition-colors"
    >
      {`{{${name}}}`}
    </button>
  )
}
