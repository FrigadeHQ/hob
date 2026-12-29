import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { defaultFilesDir, migrateFilesDir, migrateProfile } from '../src/main/migrate'
import { makePaths } from '../src/main/paths'
import { loadSettings } from '../src/main/settings'
import { Store } from '../src/main/store'

it('Wainscot reopens Hob chats, settings and models in place, including on another drive', () => {
  const root = mkdtempSync(join(tmpdir(), 'wainscot-upgrade-'))
  const profile = join(root, 'Hob')
  const docs = join(root, 'Documents')
  const chat = join(docs, 'Hob', 'chat')
  const attachment = join(chat, 'notes.txt')
  const drive = join(root, 'drive')
  const downloadsDir = join(drive, 'Hob')
  const settings = { theme: 'dark', activeModelId: 'model', downloadsDir }
  try {
    mkdirSync(profile)
    expect(defaultFilesDir(docs)).toBe(join(docs, 'Wainscot'))
    mkdirSync(chat, { recursive: true })
    writeFileSync(attachment, 'notes')
    mkdirSync(join(downloadsDir, 'models'), { recursive: true })
    writeFileSync(join(downloadsDir, 'models', 'model.gguf'), 'model')
    writeFileSync(join(profile, 'settings.json'), JSON.stringify(settings))
    const old = new Store(join(profile, 'hob.db'))
    old.createChat('c', chat)
    old.addMessage('c', { role: 'user', content: 'hello', attachments: [{ name: 'notes.txt', path: attachment, sizeBytes: 5 }] })
    old.close()

    const paths = makePaths(migrateProfile(root))
    expect(paths.root).toBe(profile)
    expect(loadSettings(paths.settings)).toEqual(settings)
    expect(paths.downloads).toBe(downloadsDir)
    paths.setDownloads(drive)
    expect(readFileSync(join(paths.models, 'model.gguf'), 'utf8')).toBe('model')
    const current = new Store(paths.db)
    try {
      expect(current.getChat('c')?.dir).toBe(join(defaultFilesDir(docs), 'chat'))
      const [message] = current.messages('c')
      expect(message.content).toBe('hello')
      expect(readFileSync(message.attachments[0].path, 'utf8')).toBe('notes')
    } finally { current.close() }
  } finally { rmSync(root, { recursive: true, force: true }) }
})

it('moves the old Thrum profile to Hob once, renaming the database', () => {
  const appData = mkdtempSync(join(tmpdir(), 'hob-mig-'))
  mkdirSync(join(appData, 'Thrum', 'models'), { recursive: true })
  writeFileSync(join(appData, 'Thrum', 'thrum.db'), 'db')
  writeFileSync(join(appData, 'Thrum', 'models', 'm.gguf'), 'model')
  migrateProfile(appData)
  expect(existsSync(join(appData, 'Thrum'))).toBe(false)
  expect(readFileSync(join(appData, 'Hob', 'hob.db'), 'utf8')).toBe('db')
  expect(readFileSync(join(appData, 'Hob', 'models', 'm.gguf'), 'utf8')).toBe('model')
  migrateProfile(appData) // second run: nothing to do
  expect(existsSync(join(appData, 'Hob', 'hob.db'))).toBe(true)
})

it('never overwrites an existing Hob profile', () => {
  const appData = mkdtempSync(join(tmpdir(), 'hob-mig-'))
  mkdirSync(join(appData, 'Thrum')); mkdirSync(join(appData, 'Hob'))
  writeFileSync(join(appData, 'Hob', 'hob.db'), 'new')
  migrateProfile(appData)
  expect(readFileSync(join(appData, 'Hob', 'hob.db'), 'utf8')).toBe('new')
  expect(existsSync(join(appData, 'Thrum'))).toBe(true)
})

it('moves ~/Documents/Thrum to Hob and points saved chats and their files at the new place', () => {
  const docs = mkdtempSync(join(tmpdir(), 'hob-docs-'))
  const oldChat = join(docs, 'Thrum', '2026-10-15 13.30')
  mkdirSync(oldChat, { recursive: true }); writeFileSync(join(oldChat, 'chart.png'), 'png')
  const store = new Store(':memory:')
  store.createChat('c', oldChat)
  store.addMessage('c', { role: 'user', content: 'hi', attachments: [{ name: 'chart.png', path: join(oldChat, 'chart.png'), sizeBytes: 3 }] })
  store.addMessage('c', { role: 'assistant', content: 'done', steps: [{ id: 's', title: 'Ran code', status: 'done', files: [join(oldChat, 'chart.png')] }] })
  migrateFilesDir(join(docs, 'Thrum'), join(docs, 'Hob'), store)
  const newChat = join(docs, 'Hob', '2026-10-15 13.30')
  expect(readFileSync(join(newChat, 'chart.png'), 'utf8')).toBe('png')
  expect(store.getChat('c')?.dir).toBe(newChat)
  const [u, a] = store.messages('c')
  expect(u.attachments[0].path).toBe(join(newChat, 'chart.png'))
  expect(a.steps[0].files).toEqual([join(newChat, 'chart.png')])
})

it('moves the Garth profile over once, models and all', () => {
  const appData = mkdtempSync(join(tmpdir(), 'hob-mig-'))
  mkdirSync(join(appData, 'Garth', 'models'), { recursive: true })
  writeFileSync(join(appData, 'Garth', 'garth.db'), 'db')
  writeFileSync(join(appData, 'Garth', 'garth.db-wal'), 'wal')
  writeFileSync(join(appData, 'Garth', 'models', 'big.gguf'), 'model')
  migrateProfile(appData)
  expect(existsSync(join(appData, 'Garth'))).toBe(false)
  expect(readFileSync(join(appData, 'Hob', 'hob.db'), 'utf8')).toBe('db')
  expect(readFileSync(join(appData, 'Hob', 'hob.db-wal'), 'utf8')).toBe('wal')
  expect(readFileSync(join(appData, 'Hob', 'models', 'big.gguf'), 'utf8')).toBe('model')
})

it('moves a Garth profile (the newest old name) to Hob, before any older one', () => {
  const appData = mkdtempSync(join(tmpdir(), 'hob-appdata-'))
  mkdirSync(join(appData, 'Garth')); writeFileSync(join(appData, 'Garth', 'garth.db'), 'new')
  mkdirSync(join(appData, 'Mabel')); writeFileSync(join(appData, 'Mabel', 'mabel.db'), 'old')
  migrateProfile(appData)
  expect(readFileSync(join(appData, 'Hob', 'hob.db'), 'utf8')).toBe('new')
  expect(existsSync(join(appData, 'Mabel'))).toBe(true)
})
