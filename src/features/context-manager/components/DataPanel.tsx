/**
 * Data Panel - Left side of Context Manager
 * Shows available resources for building context packages
 * - Custom Prompts/Context Packages
 * - Codex entries
 * - Scenes/Chapters
 * - Character states
 */

import { useState } from 'react'
import { 
  FileText, 
  Sparkles, 
  BookOpen, 
  Users, 
  MapPin, 
  Package,
  Plus,
  Search,
  ChevronRight,
  ScrollText,
  Trash2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type DataSection = 'composer' | 'generate' | 'codex' | 'scenes'

interface DataPanelProps {
  onSelectComposer: (id: string) => void
  onSelectGeneratePreset: (id: string) => void
  onSelectCodexEntry: (id: string) => void
  onSelectScene: (id: string) => void
  onNewComposer: () => void
  onNewGeneratePreset: () => void
  onDeleteComposer: (id: string) => void
  onDeleteGeneratePreset: (id: string) => void
  composers?: any[]
  generatePresets?: any[]
  codexEntries?: any[]
  scenes?: any[]
}

export function DataPanel({
  onSelectComposer,
  onSelectGeneratePreset,
  onSelectCodexEntry,
  onSelectScene,
  onNewComposer,
  onNewGeneratePreset,
  onDeleteComposer,
  onDeleteGeneratePreset,
  composers = [],
  generatePresets = [],
  codexEntries = [],
  scenes = []
}: DataPanelProps) {
  const [activeSection, setActiveSection] = useState<DataSection>('composer')
  const [searchQuery, setSearchQuery] = useState('')

  // Filter items based on search query
  const filteredComposers = (Array.isArray(composers) ? composers : []).filter(pkg => 
    pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredGeneratePresets = (Array.isArray(generatePresets) ? generatePresets : []).filter(preset => 
    preset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    preset.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredCodex = (Array.isArray(codexEntries) ? codexEntries : []).filter(entry => 
    entry.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.content?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredScenes = (Array.isArray(scenes) ? scenes : []).filter(scene => 
    scene.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scene.beat?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="w-80 bg-zinc-900 border-r border-zinc-800 flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-100">Data Browser</h2>
        <p className="text-xs text-zinc-500 mt-1">Select resources to build context</p>
      </div>

      {/* Search */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-sm text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
          />
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex border-b border-zinc-800 bg-zinc-900/50">
        <SectionTab
          icon={<Sparkles className="w-4 h-4" />}
          label="Composer"
          active={activeSection === 'composer'}
          onClick={() => setActiveSection('composer')}
        />
        <SectionTab
          icon={<FileText className="w-4 h-4" />}
          label="Generate"
          active={activeSection === 'generate'}
          onClick={() => setActiveSection('generate')}
        />
        <SectionTab
          icon={<BookOpen className="w-4 h-4" />}
          label="Codex"
          active={activeSection === 'codex'}
          onClick={() => setActiveSection('codex')}
        />
        <SectionTab
          icon={<ScrollText className="w-4 h-4" />}
          label="Scenes"
          active={activeSection === 'scenes'}
          onClick={() => setActiveSection('scenes')}
        />
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          {activeSection === 'composer' && (
            <motion.div
              key="composer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-4 space-y-2">
                <button
                  onClick={onNewComposer}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 rounded-md text-sm text-purple-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  New Composer
                </button>
                
                {filteredComposers.length === 0 ? (
                  <div className="text-center py-8 text-sm text-zinc-500">
                    {searchQuery ? 'No composers match your search' : 'No composers yet'}
                  </div>
                ) : (
                  filteredComposers.map((composer) => (
                    <DataItem
                      key={composer.id}
                      icon={<Sparkles className="w-4 h-4 text-purple-400" />}
                      title={composer.name}
                      description={composer.description}
                      onClick={() => onSelectComposer(composer.id)}
                      onDelete={() => onDeleteComposer(composer.id)}
                    />
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeSection === 'generate' && (
            <motion.div
              key="generate"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-4 space-y-2">
                <button
                  onClick={onNewGeneratePreset}
                  className="w-full flex items-center gap-2 px-3 py-2 bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/20 rounded-md text-sm text-gold-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  New Generate Preset
                </button>
                
                {filteredGeneratePresets.length === 0 ? (
                  <div className="text-center py-8 text-sm text-zinc-500">
                    {searchQuery ? 'No presets match your search' : 'No generate presets yet'}
                  </div>
                ) : (
                  filteredGeneratePresets.map((preset) => (
                    <DataItem
                      key={preset.id}
                      icon={<FileText className="w-4 h-4 text-gold-400" />}
                      title={preset.name}
                      description={preset.description}
                      onClick={() => onSelectGeneratePreset(preset.id)}
                      onDelete={() => onDeleteGeneratePreset(preset.id)}
                    />
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeSection === 'codex' && (
            <motion.div
              key="codex"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {filteredCodex.length === 0 ? (
                <div className="p-4 text-center py-8 text-sm text-zinc-500">
                  {searchQuery ? 'No codex entries match your search' : 'No codex entries yet'}
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  <CodexSection
                    title="Characters"
                    icon={<Users className="w-4 h-4" />}
                    entries={filteredCodex.filter(e => e.type === 'character')}
                    onSelect={onSelectCodexEntry}
                  />
                  <CodexSection
                    title="Locations"
                    icon={<MapPin className="w-4 h-4" />}
                    entries={filteredCodex.filter(e => e.type === 'location')}
                    onSelect={onSelectCodexEntry}
                  />
                  <CodexSection
                    title="Items"
                    icon={<Package className="w-4 h-4" />}
                    entries={filteredCodex.filter(e => e.type === 'item')}
                    onSelect={onSelectCodexEntry}
                  />
                  <CodexSection
                    title="Lore"
                    icon={<BookOpen className="w-4 h-4" />}
                    entries={filteredCodex.filter(e => e.type === 'lore')}
                    onSelect={onSelectCodexEntry}
                  />
                </div>
              )}
            </motion.div>
          )}

          {activeSection === 'scenes' && (
            <motion.div
              key="scenes"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {filteredScenes.length === 0 ? (
                <div className="p-4 text-center py-8 text-sm text-zinc-500">
                  {searchQuery ? 'No scenes match your search' : 'No scenes yet'}
                </div>
              ) : (
                <div className="p-4 space-y-2">
                  {filteredScenes.map((scene) => {
                    const locationParts = []
                    if (scene.parentAct) locationParts.push(scene.parentAct)
                    if (scene.parentChapter) locationParts.push(scene.parentChapter)
                    const location = locationParts.length > 0 ? locationParts.join(' › ') : null
                    
                    return (
                      <DataItem
                        key={scene.id}
                        icon={<ScrollText className="w-4 h-4 text-blue-400" />}
                        title={scene.title}
                        description={location ? `${location}${scene.beat ? ' • ' + scene.beat : ''}` : scene.beat}
                        badge={`${scene.wordCount || 0} words`}
                        onClick={() => onSelectScene(scene.id)}
                      />
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// Section Tab Component
interface SectionTabProps {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}

function SectionTab({ icon, label, active, onClick }: SectionTabProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs transition-colors relative ${
        active 
          ? 'text-zinc-100' 
          : 'text-zinc-500 hover:text-zinc-300'
      }`}
    >
      {icon}
      <span>{label}</span>
      {active && (
        <motion.div
          layoutId="activeDataTab"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-100"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </button>
  )
}

// Data Item Component
interface DataItemProps {
  icon: React.ReactNode
  title: string
  description?: string
  badge?: string
  onClick: () => void
  onDelete?: () => void
}

function DataItem({ icon, title, description, badge, onClick, onDelete }: DataItemProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onDelete && confirm(`Delete "${title}"?`)) {
      onDelete()
    }
  }

  return (
    <div className="w-full flex items-start gap-3 p-3 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-md transition-colors group relative">
      <button
        onClick={onClick}
        className="flex-1 flex items-start gap-3 text-left"
      >
        <div className="flex-shrink-0 mt-0.5">{icon}</div>
        <div className="flex-1">
          <div className="text-sm font-medium text-zinc-100 group-hover:text-zinc-50">{title}</div>
          {description && (
            <div className="text-xs text-zinc-500 mt-1 line-clamp-2">{description}</div>
          )}
          {badge && (
            <div className="text-xs text-zinc-600 mt-1">{badge}</div>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 flex-shrink-0 mt-0.5" />
      </button>
      {onDelete && (
        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded transition-all text-zinc-500 hover:text-red-400"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}

// Codex Section Component
interface CodexSectionProps {
  title: string
  icon: React.ReactNode
  entries: any[]
  onSelect: (id: string) => void
}

function CodexSection({ title, icon, entries, onSelect }: CodexSectionProps) {
  const [expanded, setExpanded] = useState(false)

  if (entries.length === 0) return null

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-zinc-800/50 rounded-md transition-colors"
      >
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          {icon}
          <span>{title}</span>
          <span className="text-xs text-zinc-600">({entries.length})</span>
        </div>
        <ChevronRight className={`w-4 h-4 text-zinc-500 transition-transform ${expanded ? 'rotate-90' : ''}`} />
      </button>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-4 mt-2 space-y-1">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => onSelect(entry.id)}
                  className="w-full text-left px-3 py-2 text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30 rounded transition-colors flex items-center justify-between group"
                >
                  <span>{entry.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
