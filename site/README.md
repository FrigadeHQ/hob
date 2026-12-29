# hob.chat

All paths permanently redirect to the project at https://github.com/FrigadeHQ/hob. The Wainscot marketing page and demo below remain in the source for previews.

Vercel deploys this directory from `main`. Keep the independent install:

```sh
pnpm install --ignore-workspace --frozen-lockfile
pnpm test
pnpm build
pnpm dev
```

The approved marketing page is `content/home.html`, with styles, motion scripts, font, and images in `public/marketing/`. Next prerenders the HTML route at build time. This preserves the reviewed markup and animations without a client React wrapper. The private design-study controls and alternate concepts are excluded.

The hero is a scripted UI reconstruction, not a video or a live model. Its editable source is in `demo/`, pinned to the upstream components listed in `demo/source.json`. After installing the root app dependencies, run `pnpm demo:build` to regenerate `public/marketing/hero-app/index.html` and commit the generated output with the source. The normal website build uses that checked-in output and needs no Electron dependencies.

The demo embeds its CSS, fonts, scripts, and mascot so the sandbox also works on authenticated previews. It respects reduced motion and stops its clock when hidden. The chart values reproduce the recording's bar heights; they are illustrative, not a bundled customer spreadsheet. Timing is condensed for the website.

Download links target GitHub's latest release. The Wainscot links require a release with the new installer filenames.

The website preview at `/marketing/assets/wainscot.png` returns a pre-rendered 1200 × 630 PNG. Next decodes the checked-in image at build time without rendering SVGs. To refresh it on macOS, run `swift site/github-preview.swift --site > site/content/wainscot.png.base64` from the repository root.

For GitHub's social preview, open [wainscot-github.html](../docs/assets/wainscot-github.html) on GitHub and click **Download raw file**.
Open the saved HTML file in a browser, click **Download PNG**, then upload `wainscot-github.png` under **Settings → Social preview → Edit**.

On macOS, run `swift site/github-preview.swift` from the repository root to save the PNG directly to Downloads.
After changing the artwork, refresh the standalone page with `swift site/github-preview.swift --html docs/assets`.
Run `node --test site/checks/github-preview.mjs` to check the export after changing the artwork.
