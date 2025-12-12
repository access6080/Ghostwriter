/**
 * Generation Queue System
 * Manages AI generation jobs with cancellation and history tracking
 */

import { EventEmitter } from 'events'

export type JobType = 'generation' | 'rewrite' | 'analysis'
export type JobStatus = 'pending' | 'running' | 'complete' | 'error' | 'cancelled'

export interface GenerationJob {
  id: string
  type: JobType
  status: JobStatus
  projectId: string
  sceneId: string
  templateId?: string
  userPrompt?: string
  temperature?: number
  maxTokens?: number
  existingProse?: string // For rewrites
  startedAt?: string
  completedAt?: string
  output?: string
  error?: string
  tokenCount?: number
}

export class GenerationQueue extends EventEmitter {
  private jobs: Map<string, GenerationJob> = new Map()
  private activeJob: string | null = null
  private abortControllers: Map<string, AbortController> = new Map()
  private maxHistoryPerScene: number = 10

  /**
   * Add a job to the queue
   */
  enqueue(job: Omit<GenerationJob, 'id' | 'status' | 'startedAt' | 'completedAt'>): string {
    const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const fullJob: GenerationJob = {
      ...job,
      id,
      status: 'pending',
    }

    this.jobs.set(id, fullJob)
    this.emit('job-queued', fullJob)

    // Start processing if no active job
    if (!this.activeJob) {
      this.processNext()
    }

    return id
  }

  /**
   * Get a job by ID
   */
  getJob(jobId: string): GenerationJob | null {
    return this.jobs.get(jobId) || null
  }

  /**
   * Get all jobs for a scene
   */
  getHistory(sceneId: string): GenerationJob[] {
    return Array.from(this.jobs.values())
      .filter(job => job.sceneId === sceneId && job.status === 'complete')
      .sort((a, b) => {
        const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0
        const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0
        return bTime - aTime
      })
      .slice(0, this.maxHistoryPerScene)
  }

  /**
   * Get all jobs for a project
   */
  getProjectHistory(projectId: string): GenerationJob[] {
    return Array.from(this.jobs.values())
      .filter(job => job.projectId === projectId)
      .sort((a, b) => {
        const aTime = a.completedAt || a.startedAt || ''
        const bTime = b.completedAt || b.startedAt || ''
        return bTime.localeCompare(aTime)
      })
  }

  /**
   * Cancel a job
   */
  cancel(jobId: string): boolean {
    const job = this.jobs.get(jobId)
    if (!job) return false

    // Abort if running
    const controller = this.abortControllers.get(jobId)
    if (controller) {
      controller.abort()
      this.abortControllers.delete(jobId)
    }

    // Update job status
    job.status = 'cancelled'
    job.completedAt = new Date().toISOString()
    this.emit('job-cancelled', job)

    // Process next if this was active
    if (this.activeJob === jobId) {
      this.activeJob = null
      this.processNext()
    }

    return true
  }

  /**
   * Mark a job as started
   */
  start(jobId: string, abortController: AbortController): boolean {
    const job = this.jobs.get(jobId)
    if (!job) return false

    job.status = 'running'
    job.startedAt = new Date().toISOString()
    this.activeJob = jobId
    this.abortControllers.set(jobId, abortController)
    this.emit('job-started', job)

    return true
  }

  /**
   * Mark a job as complete
   */
  complete(jobId: string, output: string, tokenCount?: number): boolean {
    const job = this.jobs.get(jobId)
    if (!job) return false

    job.status = 'complete'
    job.completedAt = new Date().toISOString()
    job.output = output
    job.tokenCount = tokenCount
    this.abortControllers.delete(jobId)
    this.emit('job-complete', job)

    // Process next
    this.activeJob = null
    this.processNext()

    return true
  }

  /**
   * Mark a job as errored
   */
  error(jobId: string, error: string): boolean {
    const job = this.jobs.get(jobId)
    if (!job) return false

    job.status = 'error'
    job.completedAt = new Date().toISOString()
    job.error = error
    this.abortControllers.delete(jobId)
    this.emit('job-error', job)

    // Process next
    this.activeJob = null
    this.processNext()

    return true
  }

  /**
   * Get the active job
   */
  getActiveJob(): GenerationJob | null {
    if (!this.activeJob) return null
    return this.getJob(this.activeJob)
  }

  /**
   * Clear history for a scene
   */
  clearSceneHistory(sceneId: string): void {
    const jobsToDelete = Array.from(this.jobs.entries())
      .filter(([_, job]) => job.sceneId === sceneId && job.status === 'complete')
      .map(([id]) => id)

    jobsToDelete.forEach(id => this.jobs.delete(id))
    this.emit('history-cleared', { sceneId })
  }

  /**
   * Clear all history
   */
  clearAllHistory(): void {
    const completed = Array.from(this.jobs.entries())
      .filter(([_, job]) => job.status === 'complete')
      .map(([id]) => id)

    completed.forEach(id => this.jobs.delete(id))
    this.emit('history-cleared', { all: true })
  }

  /**
   * Process next pending job
   */
  private processNext(): void {
    if (this.activeJob) return

    const pending = Array.from(this.jobs.values()).find(job => job.status === 'pending')
    if (pending) {
      this.emit('ready-for-next', pending)
    }
  }

  /**
   * Get queue statistics
   */
  getStats() {
    const jobs = Array.from(this.jobs.values())
    return {
      total: jobs.length,
      pending: jobs.filter(j => j.status === 'pending').length,
      running: jobs.filter(j => j.status === 'running').length,
      complete: jobs.filter(j => j.status === 'complete').length,
      error: jobs.filter(j => j.status === 'error').length,
      cancelled: jobs.filter(j => j.status === 'cancelled').length,
      activeJobId: this.activeJob,
    }
  }
}

// Singleton instance
let queueInstance: GenerationQueue | null = null

export function getGenerationQueue(): GenerationQueue {
  if (!queueInstance) {
    queueInstance = new GenerationQueue()
  }
  return queueInstance
}
