# DraftStreak

DraftStreak is a **local-only** desktop app for tracking personal writing progress. Create projects (novels, screenplays, poetry, and more), log daily writing sessions, view streaks, and browse a calendar heatmap — all without accounts, cloud sync, or an internet connection.

Built with **Electron**, **React**, **Vite**, and **JSON file storage** in your computer’s app data folder.

## Install dependencies

```bash
npm install
```

## Development

Starts the Vite dev server and opens the Electron window:

```bash
npm run dev
```

- React UI: http://localhost:5173 (loaded inside Electron)
- Data is read/written via Electron IPC (same as production)

## Package the app

Build the React app and create installable desktop packages:

```bash
npm run dist
```

Output goes to the `release/` folder (e.g. `.dmg` / `.zip` on macOS). You can drag **DraftStreak.app** to Applications or the Desktop.

## Where local data is stored

All data lives in Electron’s **userData** directory:

| Platform | Typical path |
|----------|----------------|
| macOS | `~/Library/Application Support/draftstreak/` |
| Windows | `%APPDATA%/draftstreak/` |
| Linux | `~/.config/draftstreak/` |

Files:

- `projects.json` — writing projects
- `writingLogs.json` — daily log entries
- `settings.json` — app preferences (optional)

The Settings page shows the exact path on your machine.

## Backup & import

- **Export:** File menu → Export Backup, or Settings → Export backup. Saves one JSON file with projects, logs, and settings.
- **Import:** File menu → Import Backup, or Settings → Import backup. You must confirm before existing data is replaced.

Shortcuts:

- `Cmd/Ctrl+N` — New project
- `Cmd/Ctrl+L` — New writing log

## Architecture (beginner-friendly)

- **Main process** (`electron/main.js`) — window, menus, IPC, file dialogs
- **Preload** (`electron/preload.js`) — exposes `window.draftstreakAPI` via `contextBridge` (safe bridge to React)
- **Storage** (`electron/storage.js`) — reads/writes JSON; React never uses Node `fs`
- **Renderer** (`src/`) — React UI, calculations, routing

## Known limitations

- No sync between devices (by design — local only)
- Mixed units across projects are summed naïvely on the Stats page
- Calendar heatmap intensity is based on total `amount` that day (not normalized per project)
- No rich text or manuscript import — progress is manual logging only
- First run creates empty JSON files automatically

## Future ideas

- Per-project unit normalization in stats
- Writing goals / reminders (local notifications)
- Charts for words-over-time
- Dark mode theme toggle
- Export logs to CSV
- Optional password lock for local data

## License

MIT — use and modify freely for personal projects.
