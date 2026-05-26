import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { env } from '../config/index.js'

function getUserDir(userId: string, documentId: string): string {
  return path.join(env.UPLOADS_DIR, userId, documentId)
}

export async function saveFile(
  userId: string,
  documentId: string,
  filename: string,
  buffer: Buffer,
): Promise<string> {
  const dir = getUserDir(userId, documentId)
  await mkdir(dir, { recursive: true })
  const filePath = path.join(dir, filename)
  await writeFile(filePath, buffer)
  return filePath
}

export async function readFileBuffer(filePath: string): Promise<Buffer> {
  return readFile(filePath.replace(/\\/g, '/'))
}

export async function deleteFile(filePath: string): Promise<void> {
  if (existsSync(filePath)) {
    await unlink(filePath)
  }
}

export function getAbsolutePath(relativePath: string): string {
  return path.isAbsolute(relativePath) ? relativePath : path.resolve(relativePath)
}
