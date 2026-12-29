import { existsSync, renameSync } from 'node:fs'
import { join, sep } from 'node:path'
import type { Store } from './store'

/** Wainscot opens Hob's profile in place. Only pre-Hob profiles need moving. */
export function migrateProfile(appData: string) {
  const to = join(appData, 'Hob')
  if (existsSync(to)) return to
  // the app's earlier names, newest first
  for (const [name, db] of [['Garth', 'garth.db'], ['Mabel', 'mabel.db'], ['Thrum', 'thrum.db']]) {
    const from = join(appData, name)
    if (!existsSync(from)) continue
    renameSync(from, to)
    for (const ext of ['', '-wal', '-shm']) {
      if (existsSync(join(to, `${db}${ext}`))) renameSync(join(to, `${db}${ext}`), join(to, `hob.db${ext}`))
    }
    break
  }
  return to
}

/** Keep saved absolute paths valid. Only new chat folders use the new name. */
export function defaultFilesDir(documents: string) {
  const legacy = join(documents, 'Hob')
  return existsSync(legacy) ? legacy : join(documents, 'Wainscot')
}

/** Move the chat files folder (e.g. ~/Documents/Garth → ~/Documents/Hob) and repoint saved chats. */
export function migrateFilesDir(from: string, to: string, store: Store) {
  if (!existsSync(from) || existsSync(to)) return
  renameSync(from, to)
  store.movePaths(from + sep, to + sep)
}
