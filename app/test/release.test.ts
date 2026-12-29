import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
// @ts-expect-error CommonJS electron-builder hook
import legacyDownloads from '../build/legacy-downloads.cjs'

it('keeps old direct downloads identical to the new installers without changing the update feed', async () => {
  const app = join(import.meta.dirname, '..')
  const config = readFileSync(join(app, 'electron-builder.yml'), 'utf8')
  const readme = readFileSync(join(app, '../README.md'), 'utf8')
  const root = mkdtempSync(join(tmpdir(), 'wainscot-release-'))
  const installers = ['mac-arm64.dmg', 'windows-x64.exe', 'linux-x86_64.AppImage']
  try {
    expect(config).toContain('afterAllArtifactBuild: build/legacy-downloads.cjs')
    expect(config).toContain('appId: com.frigade.hob')
    expect(config).toMatch(/^  owner: FrigadeHQ\r?\n  repo: hob$/m)
    for (const suffix of installers) {
      const platform = suffix.split('-')[0]
      expect(config).toContain('artifactName: Wainscot-' + platform + '-${arch}.${ext}')
      expect(readme).toContain('https://github.com/FrigadeHQ/hob/releases/latest/download/Wainscot-' + suffix)
      const file = join(root, 'Wainscot-' + suffix)
      writeFileSync(file, suffix)
      const alias = join(root, 'Hob-' + suffix)
      const artifactPaths = [file, file + '.blockmap', join(root, 'Wainscot-mac-arm64.zip'), join(root, 'latest.yml')]
      expect(await legacyDownloads({ artifactPaths })).toEqual([alias])
      expect(readFileSync(alias)).toEqual(readFileSync(file))
    }

    const helper = join(app, 'build/legacy-downloads.cjs')
    const wainscot = join(root, 'Wainscot-mac-arm64.dmg')
    const hob = join(root, 'Hob-mac-arm64.dmg')
    // The workflow staples Hob after the hook runs. Simulate replacing the file entirely.
    const replacement = join(root, 'stapled.dmg')
    writeFileSync(replacement, 'stapled by CI')
    renameSync(replacement, hob)
    expect(() => execFileSync(process.execPath, [helper, wainscot, hob], { stdio: 'pipe' })).toThrow()
    execFileSync(process.execPath, [helper, hob])
    expect(readFileSync(hob, 'utf8')).toBe('stapled by CI')
    expect(readFileSync(wainscot)).toEqual(readFileSync(hob))

    // The local Mac release script staples Wainscot instead.
    writeFileSync(wainscot, 'stapled locally')
    execFileSync(process.execPath, [helper, wainscot])
    expect(readFileSync(hob, 'utf8')).toBe('stapled locally')
  } finally { rmSync(root, { recursive: true, force: true }) }
})
