const { copyFileSync } = require('node:fs')
const { basename, dirname, join } = require('node:path')

// Old releases/latest/download/Hob-* links get the same files. Only direct downloads need copies;
// the ZIP, blockmaps and update manifests stay as they are.
const installers = new Set(['Wainscot-mac-arm64.dmg', 'Wainscot-windows-x64.exe', 'Wainscot-linux-x86_64.AppImage'])

function copyInstaller(file) {
  const alias = join(dirname(file), basename(file).replace(/^Wainscot-/, 'Hob-'))
  copyFileSync(file, alias)
  return alias
}

// electron-builder publishes the additional paths returned by afterAllArtifactBuild.
module.exports = async ({ artifactPaths }) => artifactPaths.filter(file => installers.has(basename(file))).map(copyInstaller)

// Stapling replaces the Mac disk image afterwards, so the release copies it again.
if (require.main === module) {
  const files = process.argv.slice(2)
  if (!files.length || files.some(file => !installers.has(basename(file)))) throw new Error('Pass the final Wainscot installers')
  files.forEach(copyInstaller)
}
