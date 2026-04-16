# vscode-es5ext-patch

Cross-platform patcher to neutralize `es5-ext/_postinstall.js` in VS Code.

## What it does

The `es5-ext` npm package (bundled inside VS Code) contains a `_postinstall.js` script that detects the user's timezone and, if it matches a Russian timezone, outputs a political message to the console. This patcher replaces that script with a no-op.

## Supported platforms

- **Linux** — VS Code, Code Insiders, Code OSS
- **macOS** — VS Code, Code Insiders
- **Windows** — VS Code, Code Insiders

## Usage

```bash
# Linux / macOS
sudo node patch-es5ext.js

# Windows (run as Administrator)
node patch-es5ext.js
```

Re-run after each VS Code update.
