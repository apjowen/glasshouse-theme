# Glasshouse

Daylight and dusk themes for VS Code, from the same glass building.

- **Two times of day**: Glasshouse Day and Glasshouse Dusk.
- **A light where you work**: a thin amber line and a very faint glow mark the function your cursor is in. Everything else stays clean.

![Glasshouse Dusk](images/dusk.png)

![Glasshouse Day](images/day.png)

Python is supported out of the box. Other languages get the light when VS Code or an installed extension can list their functions.

## Install

You need [Node.js](https://nodejs.org) and VS Code's `code` command. To add `code` on macOS, run **Shell Command: Install 'code' command in PATH** from the Command Palette.

```sh
git clone https://github.com/apjowen/glasshouse-theme.git
cd glasshouse-theme
npx @vscode/vsce package -o glasshouse.vsix
code --install-extension glasshouse.vsix
```

Then run **Preferences: Color Theme** from the Command Palette and choose Glasshouse Day or Glasshouse Dusk. To try the light, open [examples/conftest.py](examples/conftest.py) and click inside a function.

## Change what is drawn

Set `glasshouse.style` to:

- `light` (default): the amber line and glow on the current function
- `panes`: a pane of glass behind every function
- `off`: colours only

**Glasshouse: Toggle Light** in the Command Palette switches between `light` and `off`. Nothing is drawn in files over 20,000 lines.

## Suggested settings

```json
{
  "editor.fontFamily": "'JetBrains Mono', Menlo, monospace",
  "editor.fontSize": 14,
  "editor.lineHeight": 1.75,
  "editor.cursorSmoothCaretAnimation": "on",
  "window.autoDetectColorScheme": true,
  "workbench.preferredLightColorTheme": "Glasshouse Day",
  "workbench.preferredDarkColorTheme": "Glasshouse Dusk"
}
```

## How the light is drawn

VS Code has no official option for gradients behind code. The light and panes pass extra CSS through a normal editor decoration. Your VS Code installation is not modified, but a future release could stop this working. If that happens, the colour themes still work.

## Licence

[MIT](LICENSE)
