// Run for local builds and CI, even when electron-builder is invoked directly.
const { execFileSync } = require('node:child_process')
const { join } = require('node:path')

module.exports = async ({ electronPlatformName }) => {
  if (electronPlatformName !== 'darwin') return
  for (const scale of ['1', '2']) {
    execFileSync(require('electron'), [join(__dirname, 'render-dmg.cjs'), scale], { stdio: 'inherit' })
  }
}
