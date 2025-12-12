import fs from 'fs'
import path from 'path'
import { randomBytes } from 'crypto'
import {
  GhostFile,
  validateGhostFile,
  safeValidateGhostFile,
  createEmptyProject,
} from './types.js'
import { migrateToConfiguration, needsMigration } from './migration.js'

// =============================================================================
// PROJECT FILE OPERATIONS
// =============================================================================

/**
 * Create a new project with default structure
 * @param title - Project title
 * @param author - Author name
 * @returns Empty GhostFile object
 */
export const create_project = async (title: string, author: string): Promise<GhostFile> => {
  if (!title || title.trim().length === 0) {
    throw new Error('Title must be a non-empty string')
  }
  if (!author || author.trim().length === 0) {
    throw new Error('Author must be a non-empty string')
  }

  return createEmptyProject(title, author)
}

/**
 * Load a project from a .ghost file
 * Automatically migrates old projects to new schema
 * @param filePath - Absolute path to .ghost file
 * @returns Validated GhostFile object
 */
export const load_project = async (filePath: string): Promise<GhostFile> => {
  if (!filePath || !filePath.endsWith('.ghost')) {
    throw new Error('File path must point to a .ghost file')
  }

  try {
    const fileContent = await fs.promises.readFile(filePath, 'utf-8')
    const data = JSON.parse(fileContent)
    
    // Migrate if needed
    const migratedData = needsMigration(data) ? migrateToConfiguration(data) : data
    
    // Validate after migration
    return validateGhostFile(migratedData)
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in file: ${error.message}`)
    }
    throw error
  }
}

/**
 * Save a project to a .ghost file (atomic write)
 * @param filePath - Absolute path to .ghost file
 * @param data - GhostFile object to save
 */
export const save_project = async (filePath: string, data: GhostFile): Promise<void> => {
  if (!filePath || !filePath.endsWith('.ghost')) {
    throw new Error('File path must point to a .ghost file')
  }

  // Validate before saving
  const validatedData = validateGhostFile(data)

  // Update lastSavedAt timestamp
  validatedData.manifest.lastSavedAt = new Date().toISOString()

  // Ensure directory exists
  const dir = path.dirname(filePath)
  await fs.promises.mkdir(dir, { recursive: true })

  // Atomic write: write to temp file, then rename
  const jsonContent = JSON.stringify(validatedData, null, 2)
  const tmpPath = `${filePath}.tmp-${randomBytes(6).toString('hex')}`
  
  try {
    await fs.promises.writeFile(tmpPath, jsonContent, { encoding: 'utf-8' })
    await fs.promises.rename(tmpPath, filePath)
  } catch (error) {
    // Clean up temp file if it exists
    try {
      await fs.promises.unlink(tmpPath)
    } catch {
      // Ignore cleanup errors
    }
    throw error
  }
}

/**
 * Validate project data without saving
 * @param data - Unknown data to validate
 * @returns Validation result
 */
export const validate_project = (data: unknown): { valid: boolean; errors?: string[] } => {
  const result = safeValidateGhostFile(data)
  if (result.success) {
    return { valid: true }
  }
  return { valid: false, errors: result.errors }
}

/**
 * Copy an image asset to the project's asset folder
 * @param sourcePath - Source image path
 * @param projectPath - Project .ghost file path
 * @returns Relative and absolute paths
 */
export const copy_image_asset = async (
  sourcePath: string,
  projectPath: string
): Promise<{ relativePath: string; absolutePath: string }> => {
  // Ensure source file exists
  await fs.promises.access(sourcePath)

  // Determine asset folder path
  const projectDir = path.dirname(projectPath)
  const projectName = path.basename(projectPath, '.ghost')
  const assetFolder = path.join(projectDir, `${projectName}_assets`)

  // Create asset folder if it doesn't exist
  await fs.promises.mkdir(assetFolder, { recursive: true })

  // Generate unique filename to avoid conflicts
  const timestamp = Date.now()
  const ext = path.extname(sourcePath)
  const basename = path.basename(sourcePath, ext)
  const targetFilename = `${basename}_${timestamp}${ext}`
  const targetPath = path.join(assetFolder, targetFilename)

  // Copy file
  await fs.promises.copyFile(sourcePath, targetPath)

  // Return both relative and absolute paths
  const relativePath = path.join(`${projectName}_assets`, targetFilename)
  return {
    relativePath,
    absolutePath: targetPath,
  }
}

// =============================================================================
// LEGACY HELPER FUNCTIONS (Kept for backward compatibility)
// =============================================================================

export const create_dir = async (dir_name: string): Promise<string> => {
  await fs.promises.mkdir(dir_name, { recursive: true })
  return dir_name
}

export const create_file = async (file_path: string, content: string = ''): Promise<string> => {
  const dir = path.dirname(file_path)
  await fs.promises.mkdir(dir, { recursive: true })
  await fs.promises.writeFile(file_path, content, 'utf-8')
  return file_path
}

export const write_file = async (file_path: string, content: string): Promise<string> => {
  await fs.promises.writeFile(file_path, content, 'utf-8')
  return file_path
}

export const read_file = async (file_path: string): Promise<string> => {
  return await fs.promises.readFile(file_path, 'utf-8')
}

export const delete_file = async (file_path: string): Promise<string> => {
  await fs.promises.unlink(file_path)
  return file_path
}

export const delete_dir = async (dir_path: string): Promise<string> => {
  await fs.promises.rm(dir_path, { recursive: true, force: true })
  return dir_path
}