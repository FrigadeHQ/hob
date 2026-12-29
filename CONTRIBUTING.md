# Contributing to Wainscot

Thanks for helping. Bug reports, plugins and pull requests are all welcome.

## Run it

Requires Node.js 24 and pnpm 10.

```sh
pnpm install
pnpm dev              # run Wainscot
pnpm -C app test      # unit tests
pnpm -C app e2e       # end-to-end tests (hidden window, stand-in model)
```

## Pull requests

- Keep each pull request to one change, with a test that shows it working.
- Run the unit and end-to-end tests before opening it. CI runs them on Mac, Windows and Linux.
- Write interface text in plain words for people who aren't technical.
- Wainscot comes in 32 languages. Wrap new interface text in `t('…')` (blanks as `{name}`, never a template string) and add it to every table in `app/src/shared/locales/`; `node app/scripts/i18n-keys.mjs` lists all text, and the unit tests fail on a missing translation.

## Plugins

Most new abilities can be a plugin instead of a change to Wainscot itself. See the [plugin guide](docs/plugins/README.md).

## Bugs

Open an issue with what you did, what you expected and what happened. Include your system (Mac, Windows or Linux) and the model shown in Settings.
