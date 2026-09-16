# Mii Prototype

A browser-based 3D character editor with male/female starting styles, six hairstyles, face controls, clothing colors, and a named local character library.

## Development

```sh
pnpm install
pnpm dev
```

Open http://127.0.0.1:3000. Drag to orbit and scroll to zoom.

## Socrates editor

Open http://127.0.0.1:3000/socrates for the Socrates character. The original editor remains at `/`.

The Socrates page includes four hair styles (including sculpture-inspired wavy hair), three beard styles, a classical robe, a mantle robe, and two modern outfits. Face sliders and colors remain editable. Reset and New restore `socratesDefaults`.

Each route has a separate context-scoped Zustand store. Socrates saves use `socrates-avatar-library-v1`; Mii keeps `mii-avatar-library-v1` and its legacy migration behavior. Backups declare `characterKind`, and importing into the wrong editor is rejected. Existing Mii backups without a character kind remain supported.

Socrates geometry lives in `src/components/avatar/SocratesHair.tsx`, `Beard.tsx`, and `SocratesRobe.tsx`. Preset controls live in `StylePanel.tsx`, with defaults in `src/lib/avatarDefaults.ts`. No chatbot integration is included.

## Character saves

- **儲存** saves the current character and name, replacing the selected save if one exists.
- **另存新角色** creates a separate snapshot; identical names are allowed.
- **載入存檔** selects a saved character. Refresh restores the last saved or loaded entry and discards unsaved edits.
- **新增空白角色** starts from defaults without changing existing saves.
- **重設外觀** resets the editor only. Save afterward to replace the selected entry with defaults.
- **刪除存檔** asks for confirmation and preserves the current editor character as an unsaved draft.
- **備份與匯入** exports the current draft or all saved characters as JSON. Imports append new entries with unique IDs.

Data is stored under `mii-avatar-library-v1` in this browser's localStorage. It is not uploaded or synced. Clearing site data removes saves. Export before changing browsers, computers, or moving from localhost to a public domain. Legacy `mii-avatar-config-v1` data is read if no library exists and migrated on explicit save.

## Verification

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

With `pnpm dev` running, `pnpm test:browser` runs the storage smoke test using installed Google Chrome on Windows with an isolated temporary profile. It never accesses personal browser profiles. Screenshots are generated in `test-results/persistence/`.

Manual acceptance: confirm geometry, all hairstyles, orbit/zoom, saved-character switching, dirty-change confirmations, backup downloads and imports, and storage-disabled errors. Also check the stacked layout at 768px and WebGL fallback.

## Milestones

1. Project scaffold and basic 3D scene
2. Base procedural avatar
3. Live face customization
4. Presets and colors
5. Idle, blink, wave, and talk animations
6. Local save/load and reset
7. Cleanup and full acceptance checks

See [plan.md](plan.md) for the detailed specification. Milestone 5 animation work remains deferred.

## Hosting options

Cloudflare Pages can host a Next.js static export. This editor currently uses client-side rendering and browser-local persistence, so those features do not require a runtime server. Static conversion has not been enabled yet: add `output: "export"` in Next.js config, verify `pnpm build`, and deploy the generated `out/` folder. The project-local `.npmrc` currently points to a Windows D-drive store; move that machine-specific setting out of the repository or override it for the build environment before cloud deployment.
