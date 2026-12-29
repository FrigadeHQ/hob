# First Wainscot release

## Confirm before December 30

- Ask Christian who can sign and notarize with Hob's existing Apple team after Wednesday. The local Mac script defaults to team `2JNSQVN3N8`. Check the signature of the published Hob 0.2.6 app and the candidate. Confirm whether Windows 0.2.6 was signed and, if so, verify the same publisher on the new installer.
- Assign someone to test a signed upgrade from Hob 0.2.6 before the December 31 release.
- Confirm the Mac runner can run Electron. The packaging hook renders `app/build/dmg-background.svg` at both resolutions. Check that the DMG uses the generated `wainscot-background` images and that “Drag Wainscot into Applications” fits. The older `background.png` and `background@2x.png` still say Hob.

## Manual build before renaming the repository

1. In `.github/workflows/release.yml`, check that manual runs use `--publish never` for electron-builder, skip all tag and release steps, and save the outputs as Actions artifacts. Select the rename branch in **Run workflow** only after checking these guards. Leave `app/scripts/release.sh` alone. It pushes a public tag.
2. Check any explicit app bundle paths for `app/dist/mac-arm64/Wainscot.app`. Keep the existing notarization and stapling target `Hob-mac-arm64.dmg`. The packaging hook creates it alongside the Wainscot DMG. A wildcard would match both.
3. Add this step on the Mac runner immediately **after** stapling and **before** uploading. Use the same signing condition as the stapling step. The step runs from the repository root.

```yaml
- name: Verify and copy the stapled Mac installer
  working-directory: ${{ github.workspace }}
  shell: bash
  run: |
    xcrun stapler validate app/dist/Hob-mac-arm64.dmg
    node app/build/legacy-downloads.cjs app/dist/Hob-mac-arm64.dmg
    cmp app/dist/Hob-mac-arm64.dmg app/dist/Wainscot-mac-arm64.dmg
```

The file passed to the helper overwrites the other copy. The local Mac script passes Wainscot because it staples that file. An unsigned run can check packaging and filenames only.

4. Include both names below in the artifact upload for each platform. If Windows or Linux signing happens after packaging, run the helper with the final Wainscot installer path first. Compare both copies after downloading the artifacts. Keep one set of update manifests, ZIP and blockmaps. Check the Mac ZIP and its checksum separately. If `latest-mac.yml` also lists the DMG, check its size and SHA-512 after stapling and regenerate any stale metadata before release.

| Installer | Existing download |
| --- | --- |
| `Wainscot-mac-arm64.dmg` | `Hob-mac-arm64.dmg` |
| `Wainscot-windows-x64.exe` | `Hob-windows-x64.exe` |
| `Wainscot-linux-x86_64.AppImage` | `Hob-linux-x86_64.AppImage` |

## Check URLs before and after the GitHub rename

- Before renaming, record the current release at `https://github.com/FrigadeHQ/hob/releases/latest`. Check the existing Hob files and `latest-mac.yml`, `latest.yml` and `latest-linux.yml` under `https://github.com/FrigadeHQ/hob/releases/latest/download/`. Follow the manifests to their versioned assets. The manual build leaves those public links unchanged. Verify new filenames against the Actions artifacts until a release includes them.
- Also check `https://github.com/FrigadeHQ/hob/releases.atom`, `https://raw.githubusercontent.com/FrigadeHQ/hob/main/catalog/catalog.json` and a nested path on `https://hob.chat/`. Record the actual responses so redirects can be compared.
- After a separate repository rename, repeat the checks through both repository names. Keep the old name vacant so old links can redirect. Confirm an installed Hob client follows the redirects before switching any new clients or public links to the new repository.

## Before tagging

- Keep `com.frigade.hob`, the package name `hob`, Linux executable `hob` and the GitHub feed `FrigadeHQ/hob`. Old clients also use this repository for the model catalog. Keep the permanent redirect from every path on `hob.chat`.
- Leave the `Hob` profile, `hob.db`, existing chat and download folders, and browser storage keys in place. The `@hob` packages, `HOB_*` variables, native helpers, `hob-file` scheme, plugin manifests and internal API names are still in use.
- Build a candidate with a version higher than the last published release. A build at 0.2.6 cannot exercise an automatic update from Hob 0.2.6. Use a staging feed to test it before pushing a public tag.

## Test an installed copy on each platform

1. In Hob 0.2.6, save a chat with an attachment, change a setting, connect an account and download a model. Include a second drive on Windows or Linux. Back up the test profile.
2. Let the updater fetch the candidate. Quit, reopen and check the chat, attachment, settings, permissions and offline model. Use the connected account and a plugin with a saved secret to verify that Electron can still decrypt credentials after the name change. Check that only one app launches and that it can find the next update.
3. On Mac, check the signed and notarized DMG, the signed update ZIP, the Dock, menu, Keychain and an upgrade from `Hob.app`. On Windows, check NSIS replacement, shortcuts, notifications and `Uninstall Wainscot.exe`. On Linux, check that the running AppImage updates and relaunches. Test removal only on a disposable profile.
4. Check fresh installs too. The README uses `wainscot-chat.svg` until a new capture is available. The old `docs/assets/screenshot.png` still serves as a vision test fixture. Check the wordmark, button and composer in the pre-rendered 1200 × 630 preview at `/marketing/assets/wainscot.png`. When replacing the artwork with a fresh capture, remove the overlays and refresh the exports as described in `site/README.md`. Keep the production redirect in place.

## Publish in order

1. Stage both installer names for each platform, the Mac update ZIP, blockmaps and `latest*.yml` together. Check every manifest URL and checksum against the final signed files. Post-build signing can invalidate checksums.
2. Coordinate the README change with publication. The new direct links require `Wainscot-mac-arm64.dmg`, `Wainscot-windows-x64.exe` and `Wainscot-linux-x86_64.AppImage` on the latest release. Use the [release page](https://github.com/FrigadeHQ/hob/releases/latest) during any gap.
3. Verify the old and new download links, the live redirect, the catalog and an update from a production Hob install before announcing the rename. Keep repository and domain changes separate.
