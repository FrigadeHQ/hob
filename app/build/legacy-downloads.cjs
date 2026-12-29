const { copyFileSync } = require('node:fs')
const { basename, dirname, join } = require('node:path')

// Only direct downloads need aliases. Leave the ZIP, blockmaps and update manifests alone.
const mac = 'Wainscot-mac-arm64.dmg'
const legacyMac = 'Hob-mac-arm64.dmg'
const installers = new Set([mac, 'Wainscot-windows-x64.exe', 'Wainscot-linux-x86_64.AppImage'])

function copyInstaller(file) {
  const name = basename(file)
  const alias = join(dirname(file), name === legacyMac ? mac : name.replace(/^Wainscot-/, 'Hob-'))
  copyFileSync(file, alias)
  return alias
}

// electron-builder publishes the additional paths returned by afterAllArtifactBuild.
module.exports = async ({ artifactPaths }) => artifactPaths.filter(file => installers.has(basename(file))).map(copyInstaller)

// CI staples Hob, while release-mac.sh staples Wainscot. Only the stapled file is authoritative.
if (require.main === module) {
  const files = process.argv.slice(2)
  const names = files.map(file => basename(file))
  if (!names.length || names.some(name => !installers.has(name) && name !== legacyMac) ||
      (names.includes(mac) && names.includes(legacyMac))) {
    throw new Error('Pass only the final installer for each platform')
  }
  files.forEach(copyInstaller)
}
