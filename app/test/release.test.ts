import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
      expect(readme).toContain('https://github.com/FrigadeHQ/wainscot/releases/latest/download/Wainscot-' + suffix)
      const file = join(root, 'Wainscot-' + suffix)
      writeFileSync(file, suffix)
      const alias = join(root, 'Hob-' + suffix)
      const artifactPaths = [file, file + '.blockmap', join(root, 'Wainscot-mac-arm64.zip'), join(root, 'latest.yml')]
      expect(await legacyDownloads({ artifactPaths })).toEqual([alias])
      expect(readFileSync(alias)).toEqual(readFileSync(file))
    }

    // Stapling replaces the Mac disk image after the hook ran, so the release copies it again.
    const workflow = readFileSync(join(app, '../.github/workflows/release.yml'), 'utf8')
    expect(workflow).toContain('xcrun stapler staple app/dist/Wainscot-mac-arm64.dmg')
    expect(workflow).toContain('node app/build/legacy-downloads.cjs app/dist/Wainscot-mac-arm64.dmg')
    const wainscot = join(root, 'Wainscot-mac-arm64.dmg')
    writeFileSync(wainscot, 'stapled')
    execFileSync(process.execPath, [join(app, 'build/legacy-downloads.cjs'), wainscot])
    expect(readFileSync(join(root, 'Hob-mac-arm64.dmg'), 'utf8')).toBe('stapled')
  } finally { rmSync(root, { recursive: true, force: true }) }
})
