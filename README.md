# Toolbar Typer

An [Obsidian](https://obsidian.md) plugin that lets you define custom text-insertion commands and add them to the mobile toolbar (or trigger them via the command palette).

## Features

- Insert any text string with a single tap from the mobile toolbar
- Multiple characters and symbols supported
- Per-command control over how selected text is handled
- Fully configurable: name, text, icon, and selection behavior for each command
- Add or remove commands without touching any config files

## Selection Behavior

When text is selected in the editor, each command can be set to one of four behaviors:

| Behavior | Description |
|---|---|
| **Overwrite** | Replace the selected text with the inserted text |
| **Before** | Insert text immediately before the selection |
| **After** | Insert text immediately after the selection |
| **Wrap** | Insert text on both sides of the selection |

## Installation

### Using BRAT (recommended)

[BRAT](https://github.com/TfTHacker/obsidian42-brat) lets you install plugins directly from GitHub.

1. Install **BRAT** from **Settings → Community plugins → Browse**.
2. Open **Settings → BRAT** and click **Add Beta plugin**.
3. Enter this repository's URL: `https://github.com/mint149/toolbar-typer`
4. Click **Add Plugin**, then enable **Toolbar Typer** under **Settings → Community plugins**.

### Manual

1. Download `main.js` and `manifest.json` from the [latest release](../../releases/latest).
2. Copy them to your vault's plugin folder: `<vault>/.obsidian/plugins/toolbar-typer/`
3. Reload Obsidian and enable the plugin under **Settings → Community plugins**.

## Configuration

Open **Settings → Toolbar Typer** to manage your commands.

For each command you can set:

- **Name** — displayed in the command palette and toolbar tooltip
- **Text** — the string to insert
- **Icon** — any [Lucide](https://lucide.dev/icons/) icon name (live preview shown)
- **Selection behavior** — what happens when text is already selected

After saving your changes, **reload the plugin** (disable then re-enable, or restart Obsidian) for new commands to appear in the toolbar and command palette.

To add a command to the mobile toolbar, go to **Settings → Mobile toolbar** and drag the command into position.

## Development

```bash
npm install
npm run build   # one-shot build
npm run dev     # watch mode
```

Copy `main.js` and `manifest.json` into your vault's plugin folder to test locally.

## License

MIT
