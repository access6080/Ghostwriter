import { useProjectStore } from '../../stores/project'

/**
 * State Editor for entity default state
 * Allows inline editing of JSON state for codex entries
 */
export function StateEditor() {
  const { currentProject, updateCodexEntry } = useProjectStore()

  if (!currentProject) {
    return <div className="p-4 text-gray-500">No project loaded</div>
  }

  return (
    <div className="space-y-4">
      {Object.values(currentProject.codex).map((entry) => (
        <div
          key={entry.id}
          className="p-4 bg-gray-800 border border-gray-700 rounded"
        >
          <h3 className="font-semibold text-white mb-3">{entry.name}</h3>
          <div className="space-y-2">
            {Object.entries(entry.defaultState).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                <label className="text-sm text-gray-300 w-24">{key}:</label>
                <input
                  type="text"
                  value={String(value)}
                  onChange={(e) => {
                    const newState = {
                      ...entry.defaultState,
                      [key]: e.target.value,
                    }
                    updateCodexEntry(entry.id, {
                      defaultState: newState,
                    })
                  }}
                  className="flex-1 px-3 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
