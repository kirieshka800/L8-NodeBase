import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const systemNames = ['node_modules', 'package.json', 'package-lock.json', 'readme.md']
const extensions = ['.txt', '.rtf', '.json']

function isSystem(name) {
  return name.startsWith('.') || systemNames.includes(name.toLowerCase())
}

function getPath(name) {
  const full = path.resolve(root, name)
  const relative = path.relative(root, full)
  if (path.isAbsolute(relative) || relative.split(path.sep).some(isSystem)) {
    throw new Error('Недопустимый путь')
  }
  return full
}

function filePath(name) {
  const extension = path.extname(name).toLowerCase()
  if (!extensions.includes(extension)) {
    throw new Error('Неверное расширение файла')
  }
  return getPath(name)
}

export function writeFileSync(name, text) {
  fs.writeFileSync(filePath(name), text, 'utf8')
}

export async function writeFile(name, text) {
  await fsp.writeFile(filePath(name), text, 'utf8')
}

export function readFileSync(name) {
  return fs.readFileSync(filePath(name), 'utf8')
}

export async function readFile(name) {
  return fsp.readFile(filePath(name), 'utf8')
}

export function clearFileSync(name) {
  fs.truncateSync(filePath(name))
}

export async function clearFile(name) {
  await fsp.truncate(filePath(name))
}

export function replaceFileSync(name, text) {
  clearFileSync(name)
  writeFileSync(name, text)
}

export async function replaceFile(name, text) {
  await clearFile(name)
  await writeFile(name, text)
}

function removeNoise(text) {
  return text.toLowerCase().replace(/\p{Nd}/gu, '')
}

export function cleanFileSync(name) {
  const text = readFileSync(name)
  writeFileSync(name, removeNoise(text))
}

export async function cleanFile(name) {
  const text = await readFile(name)
  await writeFile(name, removeNoise(text))
}

export function copyFileSync(from, to) {
  fs.copyFileSync(filePath(from), filePath(to))
}

export async function copyFile(from, to) {
  await fsp.copyFile(filePath(from), filePath(to))
}

export function createFolderSync(name) {
  fs.mkdirSync(getPath(name), { recursive: true })
}

export async function createFolder(name) {
  await fsp.mkdir(getPath(name), { recursive: true })
}

export function removeFolderSync(name) {
  fs.rmdirSync(getPath(name))
}

export async function removeFolder(name) {
  await fsp.rmdir(getPath(name))
}

function isVisible(entry) {
  return !isSystem(entry.name) && !entry.isSymbolicLink()
}

export function listFilesSync(folder = '.') {
  const dir = getPath(folder)
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  return entries.filter(isVisible).flatMap(entry => {
    const name = path.join(dir, entry.name)
    return entry.isDirectory() ? listFilesSync(name) : [name]
  })
}

export async function listFiles(folder = '.') {
  const dir = getPath(folder)
  const entries = await fsp.readdir(dir, { withFileTypes: true })
  const paths = entries.filter(isVisible).map(entry => {
    const name = path.join(dir, entry.name)
    return entry.isDirectory() ? listFiles(name) : name
  })
  return (await Promise.all(paths)).flat()
}

function canDelete(entry) {
  return isVisible(entry) && !entry.name.toLowerCase().endsWith('.js')
}

export function clearProjectSync(folder = '.') {
  const realFolder = fs.realpathSync(getPath(folder))
  const dir = getPath(realFolder)
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries.filter(canDelete)) {
    const name = path.join(dir, entry.name)
    if (entry.isFile()) {
      fs.unlinkSync(name)
    } else if (entry.isDirectory()) {
      clearProjectSync(name)
      const remaining = fs.readdirSync(name)
      if (remaining.length === 0) removeFolderSync(name)
    }
  }
}

export async function clearProject(folder = '.') {
  const realFolder = await fsp.realpath(getPath(folder))
  const dir = getPath(realFolder)
  const entries = await fsp.readdir(dir, { withFileTypes: true })
  for (const entry of entries.filter(canDelete)) {
    const name = path.join(dir, entry.name)
    if (entry.isFile()) {
      await fsp.unlink(name)
    } else if (entry.isDirectory()) {
      await clearProject(name)
      const remaining = await fsp.readdir(name)
      if (remaining.length === 0) await removeFolder(name)
    }
  }
}
