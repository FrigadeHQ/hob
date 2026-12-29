# First Wainscot release

## Confirm before December 30

- Ask Christian who can sign and notarize with Hob's existing Apple team after Wednesday. The local Mac script defaults to team `2JNSQVN3N8`. Check the signature of the published Hob 0.2.6 app and the candidate. Confirm whether Windows 0.2.6 was signed and, if so, verify the same publisher on the new installer.
- Assign someone to test a signed upgrade from Hob 0.2.6 before the December 31 release.
- Confirm the Mac runner can run Electron. The packaging hook renders `app/build/dmg-background.svg` at both resolutions. Check that the DMG uses the generated `wainscot-background` images and that “Drag Wainscot into Applications” fits. The older `background.png` and `background@2x.png` still say Hob.

## Check the release workflow

- In `.github/workflows/release.yml`, check bundle paths, signing, notarization, stapling and upload filters. Target `Wainscot.app` and the exact Wainscot installer names below. A wildcard like `dist/*.dmg` can now match two files.
- The `afterAllArtifactBuild` hook returns three additional downloads across the platform builds. If the workflow signs or staples files after packaging, run `node app/build/legacy-downloads.cjs app/dist/Wainscot-mac-arm64.dmg` after the last change, substituting the final installer path on each platform. The local Mac script already does this and never publishes.
- For a separate upload step, include both names in the same release and compare each pair byte for byte before publishing. For direct electron-builder publishing, verify the extra files reach the staged release. Keep only one set of update manifests, ZIP and blockmaps.

| Installer | Existing download |
| --- | --- |
| `Wainscot-mac-arm64.dmg` | `Hob-mac-arm64.dmg` |
| `Wainscot-windows-x64.exe` | `Hob-windows-x64.exe` |
| `Wainscot-linux-x86_64.AppImage` | `Hob-linux-x86_64.AppImage` |

## Before tagging

- Keep `com.frigade.hob`, the package name `hob`, Linux executable `hob` and the GitHub feed `FrigadeHQ/hob`. Old clients also use this repository for the model catalog. Keep the permanent redirect from every path on `hob.chat`.
- Leave the `Hob` profile, `hob.db`, existing chat and download folders, and browser storage keys in place. The `@hob` packages, `HOB_*` variables, native helpers, `hob-file` scheme, plugin manifests and internal API names are still in use.
- Build a candidate with a version higher than the last published release. Use a staging feed to test it before pushing a public tag. The release script pushes immediately.

## Test an installed copy on each platform

1. In Hob 0.2.6, save a chat with an attachment, change a setting, connect an account and download a model. Include a second drive on Windows or Linux. Back up the test profile.
2. Let the updater fetch the candidate. Quit, reopen and check the chat, attachment, settings, permissions and offline model. Use the connected account and a plugin with a saved secret to verify that Electron can still decrypt credentials after the name change. Check that only one app launches and that it can find the next update.
3. On Mac, check the signed and notarized DMG, the signed update ZIP, the Dock, menu, Keychain and an upgrade from `Hob.app`. On Windows, check NSIS replacement, shortcuts, notifications and `Uninstall Wainscot.exe`. On Linux, check that the running AppImage updates and relaunches. Test removal only on a disposable profile.
4. Check fresh installs too. The README uses `wainscot-chat.svg` until a new capture is available. The old `docs/assets/screenshot.png` still serves as a vision test fixture. The site generates `/marketing/assets/wainscot.png` from the original 1200 × 630 artwork. Check the rendered wordmark, button and composer in the Next build. When replacing the artwork with a fresh capture, remove the overlays. Keep the production redirect in place.

## Publish in order

1. Stage both installer names for each platform, the Mac update ZIP, blockmaps and `latest*.yml` together. Check every manifest URL and checksum against the final signed files. Post-build signing can invalidate checksums.
2. Coordinate the README change with publication. The new direct links require `Wainscot-mac-arm64.dmg`, `Wainscot-windows-x64.exe` and `Wainscot-linux-x86_64.AppImage` on the latest release. Use the [release page](https://github.com/FrigadeHQ/hob/releases/latest) during any gap.
3. Verify the old and new download links, the live redirect, the catalog and an update from a production Hob install before announcing the rename. Keep repository and domain changes separate.
