import { useState, useMemo } from 'react'
import { Plus, Trash2, GripVertical, ChevronRight, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useProjectStore } from '../../stores/project'
import { useEditorStore, TabType } from '../prose-editor/editor-store'
import { AddNodeDialog } from './AddNodeDialog'
import type { ManuscriptNode, NodeType } from '../../../electron/project/types'

/**
 * Helper functions for tree operations
 */

// Get all node IDs recursively for DndContext
function getAllNodeIds(nodes: ManuscriptNode[]): string[] {
  const ids: string[] = []
  for (const node of nodes) {
    ids.push(node.id)
    if (node.children.length > 0) {
      ids.push(...getAllNodeIds(node.children))
    }
  }
  return ids
}

// Find a node by ID in the tree
function findNodeById(nodes: ManuscriptNode[], id: string): ManuscriptNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = findNodeById(node.children, id)
    if (found) return found
  }
  return null
}

// Find parent of a node
function findParentNode(nodes: ManuscriptNode[], targetId: string, parent: ManuscriptNode | null = null): ManuscriptNode | null {
  for (const node of nodes) {
    if (node.id === targetId) return parent
    const found = findParentNode(node.children, targetId, node)
    if (found !== null) return found
  }
  return null
}

// Get the hierarchy level (book=0, act=1, chapter=2, scene=3)
function getNodeLevel(type: NodeType): number {
  const levels: Record<NodeType, number> = { book: 0, act: 1, chapter: 2, scene: 3 }
  return levels[type]
}

// Check if dragging node can be dropped into target
function canDropInto(draggedNode: ManuscriptNode, targetNode: ManuscriptNode): boolean {
  const dragLevel = getNodeLevel(draggedNode.type)
  const targetLevel = getNodeLevel(targetNode.type)
  
  // Can only drop into a node one level up
  // e.g., act can drop into book, chapter into act, scene into chapter
  return dragLevel === targetLevel + 1
}

// Check if node is a descendant of another node
function isDescendant(parent: ManuscriptNode, childId: string): boolean {
  for (const child of parent.children) {
    if (child.id === childId) return true
    if (isDescendant(child, childId)) return true
  }
  return false
}

/**
 * Sortable tree node component
 */
function TreeNode({
  node,
  expandedNodes,
  onToggleExpand,
  onAddChild,
  onDelete,
  activeSceneId,
  onSelectScene,
  onOpenCombinedView,
  dragOverNodeId,
}: {
  node: ManuscriptNode
  expandedNodes: Set<string>
  onToggleExpand: (id: string) => void
  onAddChild: (parentId: string, type: NodeType) => void
  onDelete: (id: string) => void
  activeSceneId: string | null
  onSelectScene: (id: string) => void
  onOpenCombinedView: (id: string, type: TabType) => void
  dragOverNodeId: string | null
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const hasChildren = node.children.length > 0
  const isScene = node.type === 'scene'
  const isExpanded = expandedNodes.has(node.id)
  const isDragOver = dragOverNodeId === node.id

  // Get type badge letter and color
  const getTypeBadge = (type: NodeType) => {
    switch (type) {
      case 'book':
        return { letter: 'B', color: 'text-gold' }
      case 'act':
        return { letter: 'A', color: 'text-gold/90' }
      case 'chapter':
        return { letter: 'C', color: 'text-gold/80' }
      case 'scene':
        return { letter: 'S', color: 'text-gold/70' }
      default:
        return { letter: '?', color: 'text-gray-400' }
    }
  }

  const badge = getTypeBadge(node.type)

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className={`flex items-center gap-2 px-2 py-1.5 my-0.5 rounded hover:bg-gray-800 transition-colors ${
          isScene && activeSceneId === node.id ? 'bg-gold/10 border border-gold/30' : ''
        } ${isDragOver ? 'ring-2 ring-gold bg-gold/5' : ''}`}
      >
        {/* Drag Handle */}
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
          <GripVertical className="w-4 h-4 text-gray-600 hover:text-gray-400" />
        </div>

        {/* Expand/Collapse */}
        {hasChildren ? (
          <button
            onClick={() => onToggleExpand(node.id)}
            className="p-0 hover:bg-gray-700 rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        ) : (
          <div className="w-4" />
        )}

        {/* Node Title */}
        <button
          onClick={() => {
            if (node.type === 'scene') {
              onSelectScene(node.id)
            }
          }}
          onDoubleClick={() => {
            if (node.type !== 'scene') {
              onOpenCombinedView(node.id, node.type as TabType)
            }
          }}
          className="flex-1 text-left text-sm text-white hover:text-gold transition-colors truncate"
          title={node.type === 'scene' ? 'Click to edit' : 'Double-click to view combined content'}
        >
          {node.title}
        </button>

        {/* Type Badge - Single letter on right */}
        <span className={`text-xs font-bold ${badge.color}`}>
          {badge.letter}
        </span>

        {/* Word Count */}
        {node.wordCount !== undefined && node.wordCount > 0 && (
          <span className="text-xs text-gray-500">
            {node.wordCount.toLocaleString()}w
          </span>
        )}

        {/* Add Child Button */}
        {node.type !== 'scene' && (
          <button
            onClick={() => {
              const nextType: NodeType =
                node.type === 'book' ? 'act' : node.type === 'act' ? 'chapter' : 'scene'
              onAddChild(node.id, nextType)
            }}
            className="p-1 hover:bg-gold/10 rounded transition-colors"
            title={`Add ${node.type === 'book' ? 'act' : node.type === 'act' ? 'chapter' : 'scene'}`}
          >
            <Plus className="w-3 h-3 text-gray-400 hover:text-gold" />
          </button>
        )}

        {/* Delete Button */}
        <button
          onClick={() => onDelete(node.id)}
          className="p-1 hover:bg-red-900/20 rounded transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3 h-3 text-gray-400 hover:text-red-400" />
        </button>
      </motion.div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="ml-4 border-l border-gold/20"
        >
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              expandedNodes={expandedNodes}
              onToggleExpand={onToggleExpand}
              onAddChild={onAddChild}
              onDelete={onDelete}
              activeSceneId={activeSceneId}
              onSelectScene={onSelectScene}
              onOpenCombinedView={onOpenCombinedView}
              dragOverNodeId={dragOverNodeId}
            />
          ))}
        </motion.div>
      )}
    </div>
  )
}

/**
 * Main Beat Sheet Component
 */
export function BeatSheet() {
  const {
    currentProject,
    activeSceneId,
    setActiveScene,
    addManuscriptNode,
    deleteManuscriptNode,
    moveManuscriptNode,
    getManuscriptNode,
  } = useProjectStore()

  const { openTab } = useEditorStore()

  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(currentProject?.manuscript.map((n) => n.id) || [])
  )
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [addDialogParent, setAddDialogParent] = useState<{ id: string | null; type?: NodeType }>({
    id: null,
  })
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null)

  // Collect all node IDs for DndContext
  const allNodeIds = useMemo(() => {
    return currentProject ? getAllNodeIds(currentProject.manuscript) : []
  }, [currentProject])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleToggleExpand = (id: string) => {
    const newExpanded = new Set(expandedNodes)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedNodes(newExpanded)
  }

  const handleAddNode = (parentId: string | null, type: NodeType) => {
    setAddDialogParent({ id: parentId, type })
    setShowAddDialog(true)
  }

  const handleDeleteNode = (id: string) => {
    if (window.confirm('Delete this node and all children?')) {
      deleteManuscriptNode(id)
    }
  }

  const handleSelectScene = (id: string) => {
    const node = getManuscriptNode(id)
    if (node && node.type === 'scene') {
      setActiveScene(id)
      openTab(id, 'scene', node.title)
    }
  }

  const handleOpenCombinedView = (id: string, type: TabType) => {
    const node = getManuscriptNode(id)
    if (node) {
      openTab(id, type, node.title)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    // Track dragging state if needed for visual feedback
    console.log('Drag started:', event.active.id)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over || !currentProject) {
      setDragOverNodeId(null)
      return
    }

    const draggedNode = findNodeById(currentProject.manuscript, String(active.id))
    const overNode = findNodeById(currentProject.manuscript, String(over.id))

    if (!draggedNode || !overNode) {
      setDragOverNodeId(null)
      return
    }

    // Check if we can drop into this node
    if (canDropInto(draggedNode, overNode) && !isDescendant(draggedNode, overNode.id)) {
      setDragOverNodeId(String(over.id))
    } else {
      setDragOverNodeId(null)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setDragOverNodeId(null)

    if (!over || active.id === over.id || !currentProject) return

    const draggedNode = findNodeById(currentProject.manuscript, String(active.id))
    const overNode = findNodeById(currentProject.manuscript, String(over.id))

    if (!draggedNode || !overNode) return

    // Check if this is a valid drop
    if (canDropInto(draggedNode, overNode) && !isDescendant(draggedNode, overNode.id)) {
      // Drop into the over node as a child
      const newParentId = overNode.id
      const newIndex = overNode.children.length // Add to end of children
      
      moveManuscriptNode(draggedNode.id, newParentId, newIndex)
      
      // Auto-expand the parent to show the moved node
      if (!expandedNodes.has(overNode.id)) {
        setExpandedNodes(prev => new Set([...prev, overNode.id]))
      }
    } else {
      // Try to drop at the same level (reordering)
      const draggedParent = findParentNode(currentProject.manuscript, draggedNode.id)
      const overParent = findParentNode(currentProject.manuscript, overNode.id)
      
      // Only allow reordering within the same parent
      if (draggedParent?.id === overParent?.id) {
        const parentId = draggedParent?.id || null
        const siblings = parentId 
          ? findNodeById(currentProject.manuscript, parentId)?.children || []
          : currentProject.manuscript
        
        const overIndex = siblings.findIndex(n => n.id === overNode.id)
        if (overIndex !== -1) {
          moveManuscriptNode(draggedNode.id, parentId, overIndex)
        }
      }
    }
  }

  const handleQuickAdd = () => {
    handleAddNode(null, 'book')
  }

  if (!currentProject) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-gray-500">
        <p className="text-sm">No project loaded</p>
        <p className="text-xs mt-1">Beat sheet will appear here</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-[#0A0A0C]">
      {/* Header */}
      <div className="p-4 border-b border-gray-800/50">
        <h2 className="text-lg font-semibold mb-3 text-white">Beat Sheet</h2>
        <button
          onClick={handleQuickAdd}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gold/20 hover:bg-gold/30 border border-gold/40 rounded text-gold font-medium transition-all hover-glow"
        >
          <Plus className="w-4 h-4" />
          Add Book
        </button>
      </div>

      {/* Manuscript Tree */}
      <div className="flex-1 overflow-y-auto p-4">
        {currentProject.manuscript.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            <p>No books yet</p>
            <p className="text-xs mt-1">Click "Add Book" to start</p>
          </div>
        ) : (
          <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={allNodeIds}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-0">
                {currentProject.manuscript.map((node) => (
                  <TreeNode
                    key={node.id}
                    node={node}
                    expandedNodes={expandedNodes}
                    onToggleExpand={handleToggleExpand}
                    onAddChild={handleAddNode}
                    onDelete={handleDeleteNode}
                    activeSceneId={activeSceneId}
                    onSelectScene={handleSelectScene}
                    onOpenCombinedView={handleOpenCombinedView}
                    dragOverNodeId={dragOverNodeId}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add Node Dialog */}
      {showAddDialog && (
        <AddNodeDialog
          parentId={addDialogParent.id}
          suggestedType={addDialogParent.type}
          siblingCount={(() => {
            // Count existing siblings of the same type
            if (addDialogParent.id === null) {
              return currentProject?.manuscript.filter(n => n.type === (addDialogParent.type || 'book')).length || 0
            }
            const parent = getManuscriptNode(addDialogParent.id)
            return parent?.children.filter(n => n.type === addDialogParent.type).length || 0
          })()}
          onAdd={(type: NodeType, title: string) => {
            addManuscriptNode(addDialogParent.id, type, title)
            setShowAddDialog(false)
          }}
          onClose={() => setShowAddDialog(false)}
        />
      )}
    </div>
  )
}
