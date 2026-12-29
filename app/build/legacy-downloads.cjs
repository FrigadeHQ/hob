const { copyFileSync } = require('node:fs')
const { basename, dirname, join } = require('node:path')

// Only direct downloads need aliases. Leave the ZIP, blockmaps and update manifests alone.
const installers = new Set(['Wainscot-mac-arm64.dmg', 'Wainscot-windows-x64.exe', 'Wainscot-linux-x86_64.AppImage'])

function copyInstallers(artifactPaths) {
  return artifactPaths.filter(file => installers.has(basename(file))).map(file => {
    const alias = join(dirname(file), basename(file).replace(/^Wainscot-/, 'Hob-'))
    copyFileSync(file, alias)
    return alias
  })
}

// electron-builder publishes the additional paths returned by afterAllArtifactBuild.
module.exports = async ({ artifactPaths }) => copyInstallers(artifactPaths)

// Also refresh copies after any signing or stapling done outside electron-builder.
if (require.main === module) {
  const files = process.argv.slice(2)
  if (!files.length || files.some(file => !installers.has(basename(file)))) {
    throw new Error('Pass the final Wainscot installer paths')
  }
  copyInstallers(files)
}
