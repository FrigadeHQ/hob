import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { makePaths } from '../src/main/paths'

describe('makePaths', () => {
  it('ignores an unrelated Hob folder and keeps Wainscot selected when both folders have models', () => {
    const root = mkdtempSync(join(tmpdir(), 'wainscot-drive-'))
    const data = join(root, 'data')
    const drive = join(root, 'drive')
    try {
      mkdirSync(join(drive, 'Hob'), { recursive: true })
      const paths = makePaths(data)
      paths.setDownloads(drive)
      expect(paths.downloads).toBe(join(drive, 'Wainscot'))

      mkdirSync(join(drive, 'Hob', 'models'))
      const restarted = makePaths(data)
      restarted.setDownloads(drive)
      expect(restarted.downloads).toBe(join(drive, 'Wainscot'))
    } finally { rmSync(root, { recursive: true, force: true }) }
  })

  it('keeps downloads in app data until another folder is picked, then everything big goes there, also after a restart', () => {
    const data = mkdtempSync(join(tmpdir(), 'hob-data-'))
    const drive = mkdtempSync(join(tmpdir(), 'hob-drive-'))
    const p = makePaths(data)
    expect([p.downloads, p.models, p.vision, p.speech]).toEqual([data, join(data, 'models'), join(data, 'vision'), join(data, 'speech')])

    p.setDownloads(drive)
    // a folder of its own, so it's clear what it is and removing Wainscot can take all of it
    const folder = join(drive, 'Wainscot')
    expect([p.downloads, p.models, p.vision, p.speech]).toEqual([folder, join(folder, 'models'), join(folder, 'vision'), join(folder, 'speech')])
    expect(makePaths(data).models).toBe(join(folder, 'models'))
    // chats and settings stay put
    expect(p.db).toBe(join(data, 'hob.db'))
  })
})
