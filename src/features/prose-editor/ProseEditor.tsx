import { useProjectStore } from '../../stores/project'
import { useEditorStore } from './editor-store'
import { EditorTabs } from './EditorTabs'
import { SceneEditor } from './SceneEditor'
import { DescriptionEditor } from './DescriptionEditor'
import { FileText, PenTool } from 'lucide-react'
import './editor-styles.css'

export function ProseEditor() {
  const { currentProject } = useProjectStore()
  const { tabs, activeTabId } = useEditorStore()

  const activeTab = tabs.find((t) => t.id === activeTabId)

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-gray-500">
        <p className="text-sm">No project loaded</p>
      </div>
    )
  }

  if (tabs.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-gray-500">
        <PenTool className="w-12 h-12 mb-4 text-gray-600" />
        <p className="text-sm font-medium">No scene open</p>
        <p className="text-xs mt-1 text-gray-600 text-center max-w-xs">
          Click on a scene in the beat sheet to start writing.
          <br />
          Double-click on a chapter or act to view combined content.
        </p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Tab Bar */}
      <EditorTabs />

      {/* Editor Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab ? (
          activeTab.contentType === 'description' ? (
            <DescriptionEditor
              key={activeTab.id}
              nodeId={activeTab.nodeId}
            />
          ) : (
            <SceneEditor
              key={activeTab.id}
              nodeId={activeTab.nodeId}
              nodeType={activeTab.nodeType}
            />
          )
        ) : (
          <div className="h-full flex items-center justify-center p-6 text-gray-500">
            <div className="text-center">
              <FileText className="w-10 h-10 mx-auto mb-3 text-gray-600" />
              <p className="text-sm">Select a tab to view content</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}