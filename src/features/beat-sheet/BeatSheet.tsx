import { useState, useMemo } from 'react'
import { Plus, Trash2, GripVertical, ChevronRight, ChevronDown } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useProjectStore } from '../../stores/project'
import { AddNodeDialog } from './AddNodeDialog'
import type { ManuscriptNode, NodeType } from '../../../electron/project/types'

/**
 * Sortable tree node component
 */
function TreeNode({
  node,
  parentId,
  isExpanded,
  onToggleExpand,
  onAddChild,
  onDelete,
  activeSceneId,
  onSelectScene,
}: {
  node: ManuscriptNode
  parentId: string | null
  isExpanded: boolean
  onToggleExpand: (id: string) => void
  onAddChild: (parentId: string, type: NodeType) => void
  onDelete: (id: string) => void
  activeSceneId: string | null
  onSelectScene: (id: string) => void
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

  // Get type color
  const getTypeColor = (type: NodeType) => {
    switch (type) {
      case 'book':
        return 'bg-blue-900 text-blue-200'
      case 'act':
        return 'bg-green-900 text-green-200'
      case 'chapter':
        return 'bg-yellow-900 text-yellow-200'
      case 'scene':
        return 'bg-purple-900 text-purple-200'
      default:
        return 'bg-gray-700 text-gray-200'
    }
  }

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`flex items-center gap-2 px-2 py-1.5 my-0.5 rounded hover:bg-gray-800 transition-colors ${
          isScene && activeSceneId === node.id ? 'bg-blue-900 border border-blue-700' : ''
        }`}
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

        {/* Type Badge */}
        <span className={`text-xs px-2 py-0.5 rounded font-medium ${getTypeColor(node.type)}`}>
          {node.type}
        </span>

        {/* Node Title */}
        <button
          onClick={() => isScene && onSelectScene(node.id)}
          className="flex-1 text-left text-sm text-white hover:text-blue-300 transition-colors truncate"
        >
          {node.title}
        </button>

        {/* Word Count */}
        {node.wordCount > 0 && (
          <span className="text-xs text-gray-500 ml-2">
            {node.wordCount.toLocaleString()} words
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
            className="p-1 hover:bg-gray-700 rounded transition-colors"
            title={`Add ${node.type === 'book' ? 'act' : node.type === 'act' ? 'chapter' : 'scene'}`}
          >
            <Plus className="w-3 h-3 text-gray-400 hover:text-blue-400" />
          </button>
        )}

        {/* Delete Button */}
        <button
          onClick={() => onDelete(node.id)}
          className="p-1 hover:bg-gray-700 rounded transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3 h-3 text-gray-400 hover:text-red-400" />
        </button>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="ml-4 border-l border-gray-700">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              parentId={node.id}
              isExpanded={isExpanded}
              onToggleExpand={onToggleExpand}
              onAddChild={onAddChild}
              onDelete={onDelete}
              activeSceneId={activeSceneId}
              onSelectScene={onSelectScene}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Recursive function to find node in tree
 */
function findNodeInTree(nodes: ManuscriptNode[], id: string): ManuscriptNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = findNodeInTree(node.children, id)
    if (found) return found
  }
  return null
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
  } = useProjectStore()

  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(currentProject?.manuscript.map((n) => n.id) || [])
  )
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [addDialogParent, setAddDialogParent] = useState<{ id: string | null; type?: NodeType }>({
    id: null,
  })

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
    setActiveScene(id)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    // Find the nodes being dragged
    const draggedNode = findNodeInTree(currentProject?.manuscript || [], String(active.id))
    if (!draggedNode) return

    // For now, just reorder at same level
    // Future: implement proper tree reordering
    console.log('Drag:', active.id, 'Over:', over.id)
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
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold mb-3 text-white">Beat Sheet</h2>
        <button
          onClick={handleQuickAdd}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium transition-colors"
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
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={currentProject.manuscript.map((n) => n.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-0">
                {currentProject.manuscript.map((node) => (
                  <TreeNode
                    key={node.id}
                    node={node}
                    parentId={null}
                    isExpanded={expandedNodes.has(node.id)}
                    onToggleExpand={handleToggleExpand}
                    onAddChild={handleAddNode}
                    onDelete={handleDeleteNode}
                    activeSceneId={activeSceneId}
                    onSelectScene={handleSelectScene}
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
          onAdd={(type, title) => {
            addManuscriptNode(addDialogParent.id, type, title)
            setShowAddDialog(false)
          }}
          onClose={() => setShowAddDialog(false)}
        />
      )}
    </div>
  )
}
