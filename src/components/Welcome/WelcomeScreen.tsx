import { FolderOpen, FilePlus, BookOpen, Github, Clock } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { CreateProjectDialog } from './CreateProjectDialog'

export function WelcomeScreen() {
  const { loadProject } = useProjectStore()
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const handleOpenProject = async () => {
    try {
      await loadProject()
    } catch (error) {
      console.error('Failed to load project:', error)
    }
  }

  return (
    <>
      <div className="h-full w-full flex overflow-hidden bg-[#09090B]">
        {/* Left Brand Panel */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-[40%] relative flex flex-col justify-between p-12 border-r border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-black/50"
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
             <div className="absolute -top-[20%] -left-[20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_center,rgba(217,158,54,0.03)_0%,transparent_60%)]" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gold/10 rounded-lg border border-gold/20">
                <BookOpen className="w-6 h-6 text-gold" />
              </div>
              <span className="text-sm font-medium text-gold tracking-wider uppercase">Ghostwriter</span>
            </div>
            
            <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
              Craft your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-amber-600">masterpiece</span>
            </h1>
            
            <p className="text-lg text-gray-400 max-w-md leading-relaxed">
              A local-first creative writing IDE designed for focus, flow, and storytelling.
            </p>
          </div>

          <div className="relative z-10 text-xs text-gray-600 font-mono">
            v1.0.0-beta
          </div>
        </motion.div>

        {/* Right Actions Panel */}
        <div className="flex-1 flex flex-col p-12 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-2xl w-full mx-auto flex flex-col h-full"
          >
            {/* Quick Actions */}
            <section className="flex-shrink-0">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">Get Started</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setShowCreateDialog(true)}
                  className="group flex items-center gap-4 p-6 glass-panel hover-glow hover:border-gold/50 transition-all text-left"
                >
                  <div className="p-3 bg-gray-800 rounded-lg group-hover:bg-gold/10 transition-colors">
                    <FilePlus className="w-6 h-6 text-gray-400 group-hover:text-gold transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-gold transition-colors">New Project</h3>
                    <p className="text-xs text-gray-500 mt-1">Create a new story</p>
                  </div>
                </button>

                <button
                  onClick={handleOpenProject}
                  className="group flex items-center gap-4 p-6 glass-panel hover-glow hover:border-gold/50 transition-all text-left"
                >
                  <div className="p-3 bg-gray-800 rounded-lg group-hover:bg-gold/10 transition-colors">
                    <FolderOpen className="w-6 h-6 text-gray-400 group-hover:text-gold transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-gold transition-colors">Open Project</h3>
                    <p className="text-xs text-gray-500 mt-1">Continue working</p>
                  </div>
                </button>
              </div>
            </section>

            {/* Recent Projects */}
            <section className="flex-1 flex flex-col min-h-0 mt-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Recent Work</h2>
              </div>
              
              <div className="glass-panel flex-1 overflow-hidden relative">
                {/* Placeholder for empty state */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                  <Clock className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">No recent projects found</p>
                </div>
              </div>
            </section>
          </motion.div>
        </div>
      </div>

      {/* Create Project Dialog */}
      {showCreateDialog && (
        <CreateProjectDialog onClose={() => setShowCreateDialog(false)} />
      )}
    </>
  )
}
