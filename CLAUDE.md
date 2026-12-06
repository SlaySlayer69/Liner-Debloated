# CLAUDE.md

Read and follow `AGENTS.md` and `CONTRIBUTING.md` before any analysis or code changes.

@AGENTS.md

## This fork (SlaySlayer69/Liner-Debloated)

Rules from the fork's owner; they take precedence over upstream conventions where they differ.

- Talk to the owner in German (answers, explanations, PR texts).
- The app's own languages are mainly **English and German**: every new user-facing string goes into
  `src/languages/locales/en.json` **and** `de.json` (other languages fall back to English).
- **Keep `README.md` current with every change**: features, the settings table, the current version, the
  release/update steps. A pull request that changes behaviour updates the README in the same PR.
- **New upstream features and design changes are merged behind a switch in the app settings** (usually
  Settings → Appearance → Design, `src/features/settings/store/designPrefsStore.ts`, or the settings tab of
  the feature), so the owner can turn them off — unless the owner says otherwise for a change.
- Builds are **Windows only**: `.github/workflows/release.yml` builds the Windows installer and puts it on a
  **draft** release (the license forbids public binaries). Do not add macOS or Linux builds back.
- Updates come from this fork's releases (`electron/fork-updater/`), never from the original's.
- No guest mode without a Liner account (license §4(e)).
