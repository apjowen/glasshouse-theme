<p align="center">
  <img src="icon.png" width="128" alt="A four-storey glass building with amber light inside">
</p>

<h1 align="center">Glasshouse</h1>

<p align="center">
  Two VS Code themes from the same glass building,<br>one in daylight and one at dusk.
</p>

<p align="center">
  <img src="images/hero.png" width="900" alt="One editor window split diagonally, with Glasshouse Day on the left and Glasshouse Dusk on the right">
</p>

## Follow the amber

In both themes, amber marks what is live: the cursor, the matching bracket, search results and the function you are working in. Panels are separated by thin glass-green edges, so the structure stays visible and the amber stands out.

## A light where you work

A thin amber line and a very faint glow mark the function your cursor is in. Everything else stays clean.

Python is supported out of the box. Other languages get the light when VS Code or an installed extension can list their functions. Nothing is drawn in files over 20,000 lines.

Set `glasshouse.style` to choose what is drawn:

| Value | What you see |
| :--- | :--- |
| `light` (default) | The amber line and glow on the current function |
| `panes` | A pane of glass behind every function |
| `off` | Colours only |

**Glasshouse: Toggle Light** in the Command Palette switches between `light` and `off`.

## The themes

### Glasshouse Day

Pale panes, white slabs and dark ink text.

<img src="images/day.png" width="900" alt="Glasshouse Day showing a Python test file">

### Glasshouse Dusk

Deep blue-green glass with warm light inside.

<img src="images/dusk.png" width="900" alt="Glasshouse Dusk showing the same Python test file">

<sub>The font is JetBrains Mono, which is not included.</sub>

## Install

You need VS Code 1.75 or later.

1. Download the `.vsix` file from the [latest release](https://github.com/apjowen/glasshouse-theme/releases/latest).
2. In VS Code, run **Extensions: Install from VSIX...** from the Command Palette and choose the file.
3. Run **Preferences: Color Theme** and pick **Glasshouse Day** or **Glasshouse Dusk**.

To try the light, open [examples/conftest.py](examples/conftest.py) and click inside a function.

### From the terminal

```sh
curl -LO https://github.com/apjowen/glasshouse-theme/releases/download/v0.3.4/glasshouse-theme-0.3.4.vsix
code --install-extension glasshouse-theme-0.3.4.vsix
```

If `code` isn't found on macOS, run **Shell Command: Install 'code' command in PATH** from the Command Palette first.

To check it installed, run `code --list-extensions` and look for `apjowen.glasshouse-theme`. To switch it on, use the theme lines in [Suggested settings](#suggested-settings).

### Build it yourself

You need [Node.js](https://nodejs.org) and the `code` command.

```sh
git clone https://github.com/apjowen/glasshouse-theme.git
cd glasshouse-theme
npx @vscode/vsce package -o glasshouse.vsix
code --install-extension glasshouse.vsix
```

## Suggested settings

These switch between Day and Dusk with your system, and match the font in the screenshots:

```json
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredLightColorTheme": "Glasshouse Day",
  "workbench.preferredDarkColorTheme": "Glasshouse Dusk",
  "editor.fontFamily": "'JetBrains Mono', Menlo, monospace",
  "editor.fontSize": 14,
  "editor.lineHeight": 1.75,
  "editor.cursorSmoothCaretAnimation": "on"
}
```

## Palette

<img src="images/palette.png" width="900" alt="Colour swatches for both themes; the values are in the table below">

| Role | Day | Dusk |
| :--- | :--- | :--- |
| Editor background | `#F8FBFC` | `#10232A` |
| Text | `#12262C` | `#E3EEEF` |
| Live (amber) | `#F59A23` | `#FFAE42` |
| Keyword | `#0A6653` | `#74D3C3` |
| String | `#8A4B00` | `#FFC98A` |
| Constant | `#B23A17` | `#FF9F80` |
| Function | `#0B5A9C` | `#A5D8F3` |
| Type | `#5B3CB4` | `#C6C0FF` |
| Comment | `#51676F` | `#92ACB2` |

Every syntax colour has a contrast ratio of at least 4.5:1 against the editor background, comments included.

## Adjust a colour

Override any colour for one theme without editing the theme files:

```json
{
  "workbench.colorCustomizations": {
    "[Glasshouse Dusk]": {
      "editorCursor.foreground": "#FFC776"
    }
  }
}
```

To change the theme itself, edit the files in [`themes/`](themes/). Run **Developer: Inspect Editor Tokens and Scopes** from the Command Palette to see which rule colours the code under your cursor.

## How the light is drawn

VS Code has no official option for gradients behind code. The light and panes pass extra CSS through a normal editor decoration. Your VS Code installation is not modified, but a future release could stop this working. If that happens, the colour themes still work.

## Licence

[MIT](LICENSE)
