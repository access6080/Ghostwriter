/**
 * Vector Database Index
 * 
 * Manages LanceDB operations for semantic search over Codex entries.
 * Stores embeddings of entity descriptions for efficient similarity search.
 */

import * as lancedb from '@lancedb/lancedb'
import * as arrow from 'apache-arrow'
import { app } from 'electron'
import path from 'path'
import fs from 'fs/promises'
import type { CodexEntry } from '../project/types'
import { generateEmbedding, initEmbeddings, getEmbeddingDimension } from './embeddings'

interface VectorRecord {
  id: string
  entityId: string
  name: string
  type: string
  description: string
  vector: number[]
  aliases?: string[]
  createdAt: string
  [key: string]: unknown // Index signature for LanceDB compatibility
}

interface SearchResult {
  entityId: string
  name: string
  type: string
  description: string
  score: number
  aliases: string[]
}

let db: lancedb.Connection | null = null
let currentProjectId: string | null = null

/**
 * Get the vector database directory path
 */
function getVectorDbPath(projectId: string): string {
  const userDataPath = app.getPath('userData')
  return path.join(userDataPath, 'vectors', projectId)
}

/**
 * Initialize LanceDB connection for a project
 */
export async function initVectorDb(projectId: string): Promise<void> {
  if (db && currentProjectId === projectId) {
    return // Already initialized for this project
  }

  // Initialize embeddings first
  await initEmbeddings()

  const dbPath = getVectorDbPath(projectId)
  
  // Ensure directory exists
  await fs.mkdir(dbPath, { recursive: true })

  console.log('[VectorDB] Initializing database at:', dbPath)
  
  try {
    db = await lancedb.connect(dbPath)
    currentProjectId = projectId
    console.log('[VectorDB] Database initialized successfully')
  } catch (error) {
    console.error('[VectorDB] Failed to initialize database:', error)
    throw new Error('Failed to initialize vector database')
  }
}

/**
 * Create or get the codex table
 */
async function getCodexTable(): Promise<lancedb.Table> {
  if (!db) {
    throw new Error('Vector database not initialized')
  }

  try {
    // Check if table exists
    const tables = await db.tableNames()
    
    if (tables.includes('codex')) {
      return await db.openTable('codex')
    }

    // Create new table with explicit Arrow schema
    const dimension = getEmbeddingDimension()
    const schema = new arrow.Schema([
      new arrow.Field('id', new arrow.Utf8()),
      new arrow.Field('entityId', new arrow.Utf8()),
      new arrow.Field('name', new arrow.Utf8()),
      new arrow.Field('type', new arrow.Utf8()),
      new arrow.Field('description', new arrow.Utf8()),
      new arrow.Field('vector', new arrow.FixedSizeList(dimension, new arrow.Field('item', new arrow.Float32()))),
      new arrow.Field('aliases', new arrow.List(new arrow.Field('item', new arrow.Utf8()))),
      new arrow.Field('createdAt', new arrow.Utf8()),
    ])
    
    // Create table with schema and empty data
    return await db.createTable('codex', [], { schema })
  } catch (error) {
    console.error('[VectorDB] Failed to get/create table:', error)
    throw new Error('Failed to access codex table')
  }
}

/**
 * Index a single codex entry
 */
export async function indexEntry(entry: CodexEntry): Promise<void> {
  if (!db) {
    throw new Error('Vector database not initialized')
  }

  try {
    const table = await getCodexTable()
    
    // Generate embedding for description
    const embedding = await generateEmbedding(entry.description)

    const record: VectorRecord = {
      id: `vec_${entry.id}`,
      entityId: entry.id,
      name: entry.name,
      type: entry.type,
      description: entry.description,
      vector: embedding,
      aliases: entry.aliases || [],
      createdAt: entry.createdAt,
    }

    // Delete existing record if any
    await table.delete(`"entityId" = '${entry.id}'`)
    
    // Insert new record
    await table.add([record])
    
    console.log(`[VectorDB] Indexed entry: ${entry.name} (${entry.type})`)
  } catch (error) {
    console.error('[VectorDB] Failed to index entry:', error)
    throw new Error(`Failed to index entry: ${entry.name}`)
  }
}

/**
 * Index multiple codex entries in batch
 */
export async function indexEntries(entries: CodexEntry[]): Promise<void> {
  if (!db) {
    throw new Error('Vector database not initialized')
  }

  if (entries.length === 0) {
    return
  }

  console.log(`[VectorDB] Indexing ${entries.length} entries...`)

  try {
    const table = await getCodexTable()
    const records: VectorRecord[] = []

    // Generate embeddings for all entries
    for (const entry of entries) {
      try {
        const embedding = await generateEmbedding(entry.description)
        
        records.push({
          id: `vec_${entry.id}`,
          entityId: entry.id,
          name: entry.name,
          type: entry.type,
          description: entry.description,
          vector: embedding,
          aliases: entry.aliases || [],
          createdAt: entry.createdAt,
        })
      } catch (error) {
        console.error(`[VectorDB] Failed to generate embedding for ${entry.name}:`, error)
        // Continue with other entries
      }
    }

    if (records.length === 0) {
      console.warn('[VectorDB] No valid records to index')
      return
    }

    // Delete all existing records for these entities first to prevent duplicates
    // Use try-catch to handle case where no records exist yet
    try {
      const entityIds = records.map(r => `'${r.entityId}'`).join(', ')
      await table.delete(`"entityId" IN (${entityIds})`)
    } catch (error) {
      // Ignore delete errors (e.g., if no matching records exist)
      console.log('[VectorDB] No existing records to delete')
    }
    
    // Add new records
    await table.add(records)

    console.log(`[VectorDB] Successfully indexed ${records.length} entries`)
  } catch (error) {
    console.error('[VectorDB] Failed to index entries:', error)
    throw new Error('Failed to index entries')
  }
}

/**
 * Rebuild the entire index from scratch
 */
export async function rebuildIndex(entries: CodexEntry[]): Promise<void> {
  if (!db) {
    throw new Error('Vector database not initialized')
  }

  console.log('[VectorDB] Rebuilding entire index...')

  try {
    // Drop existing table
    const tables = await db.tableNames()
    if (tables.includes('codex')) {
      await db.dropTable('codex')
    }

    // Index all entries
    await indexEntries(entries)

    console.log('[VectorDB] Index rebuild complete')
  } catch (error) {
    console.error('[VectorDB] Failed to rebuild index:', error)
    throw new Error('Failed to rebuild index')
  }
}

/**
 * Search for similar codex entries
 */
export async function searchLore(
  query: string,
  limit: number = 5,
  entityType?: string
): Promise<SearchResult[]> {
  if (!db) {
    throw new Error('Vector database not initialized')
  }

  if (!query || query.trim().length === 0) {
    return []
  }

  try {
    const table = await getCodexTable()
    
    // Generate query embedding
    const queryEmbedding = await generateEmbedding(query)

    // Perform vector search
    let searchQuery = table
      .search(queryEmbedding)
      .limit(limit)

    // Filter by entity type if specified
    if (entityType) {
      searchQuery = searchQuery.where(`type = '${entityType}'`)
    }

    const results = await searchQuery.toArray()

    // Convert to SearchResult format with plain serializable objects
    const searchResults: SearchResult[] = results.map((row: Record<string, unknown>) => {
      // Extract values and ensure they're plain JavaScript types
      const entityId = String(row.entityId || '')
      const name = String(row.name || '')
      const type = String(row.type || '')
      const description = String(row.description || '')
      const score = Number(row._distance) || 0
      const aliases = Array.isArray(row.aliases) 
        ? row.aliases.map(a => String(a))
        : []
      
      return {
        entityId,
        name,
        type,
        description,
        score,
        aliases,
      }
    })

    // Deduplicate by entityId, keeping the result with the best (lowest) score
    const uniqueResults = new Map<string, SearchResult>()
    for (const result of searchResults) {
      const existing = uniqueResults.get(result.entityId)
      if (!existing || result.score < existing.score) {
        uniqueResults.set(result.entityId, result)
      }
    }

    const deduplicatedResults = Array.from(uniqueResults.values())
    console.log(`[VectorDB] Found ${deduplicatedResults.length} results for query: "${query}"`)
    
    return deduplicatedResults
  } catch (error) {
    console.error('[VectorDB] Search failed:', error)
    throw new Error('Search failed')
  }
}

/**
 * Delete an entry from the index
 */
export async function deleteEntry(entityId: string): Promise<void> {
  if (!db) {
    throw new Error('Vector database not initialized')
  }

  try {
    const table = await getCodexTable()
    await table.delete(`"entityId" = '${entityId}'`)
    console.log(`[VectorDB] Deleted entry: ${entityId}`)
  } catch (error) {
    console.error('[VectorDB] Failed to delete entry:', error)
    // Don't throw - this is not critical
  }
}

/**
 * Get index statistics
 */
export async function getIndexStats(): Promise<{
  totalEntries: number
  dimension: number
  projectId: string | null
}> {
  if (!db) {
    return {
      totalEntries: 0,
      dimension: getEmbeddingDimension(),
      projectId: null,
    }
  }

  try {
    const table = await getCodexTable()
    const count = await table.countRows()

    return {
      totalEntries: count,
      dimension: getEmbeddingDimension(),
      projectId: currentProjectId,
    }
  } catch (error) {
    console.error('[VectorDB] Failed to get stats:', error)
    return {
      totalEntries: 0,
      dimension: getEmbeddingDimension(),
      projectId: currentProjectId,
    }
  }
}

/**
 * Close the database connection
 */
export async function closeVectorDb(): Promise<void> {
  if (db) {
    // LanceDB connections don't need explicit closing
    db = null
    currentProjectId = null
    console.log('[VectorDB] Database closed')
  }
}
