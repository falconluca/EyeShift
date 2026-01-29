# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

```bash
# Development mode (watches and rebuilds on changes)
npm run dev

# Production build
npm run build
```

The built `dist/` directory is what gets loaded into Chrome as an unpacked extension.

## Build Architecture

**This project uses a custom build script (`build.js`), not standard Vite configuration.**

The build script runs three separate Vite builds with different configurations:

1. **Popup** → `dist/popup/` - ES modules with code splitting
2. **Content Script** → `dist/content.js` - **IIFE format, all dependencies inlined**
3. **Background Worker** → `dist/background.js` - ES module

### Critical: Content Script Must Be IIFE

The content script is built as an IIFE (Immediately Invoked Function Expression), NOT as an ES module. This is required because:

- Chrome Manifest V3's `type: "module"` for content scripts has loading issues with code splitting
- IIFE bundles all dependencies into a single file, avoiding chunk loading problems
- The manifest does NOT specify `type: "module"` for content_scripts

When modifying the build, ensure the content script build configuration keeps:

```js
{
  output: {
    entryFileNames: 'content.js',
    format: 'iife'
  }
}
```

## Extension Architecture

```
┌─────────┐  chrome.runtime.sendMessage  ┌──────────────┐
│  Popup  │ ──────────────────────────────▶│  Background  │
└─────────┘                               │  Service     │
     ▲                                     │  Worker      │
     │                                     └──────────────┘
     │                                             │
     │ chrome.runtime.sendMessage                  │
     │                                             │
     │                                     ┌───────▼──────────┐
     └─────────────────────────────────────▶│ Content Script   │
          UPDATE_CONFIG, TOGGLE_OVERLAY      │ (creates overlay │
                                                 on every page)  │
                                                 └────────────────┘
```

### Message Flow

1. **Popup → Background**: User actions (toggle, change settings, manage presets/whitelist)
2. **Background → Content Script**: Broadcasts config updates to all tabs via `notifyAllTabs()`
3. **Content Script → Background**: Requests initial config on page load

### Storage Schema

All settings stored in `chrome.storage.local`:

```typescript
{
  config: OverlayConfig,      // Current overlay settings
  whitelist: WhitelistRule[], // Whitelist patterns
  presets: Preset[],          // User-defined presets
  currentPresetId: string     // Active preset ID
}
```

### Overlay Implementation

The overlay is a `<div>` with:

- `id: "eyeshift-overlay"`
- `pointer-events: none` (doesn't interfere with page interactions)
- `z-index: 2147483647` (maximum)
- `mix-blend-mode` for color effect (multiply, overlay, soft-light, etc.)
- RGB background color with opacity based on config

Created by `OverlayManager` class in [src/content/overlay.ts](src/content/overlay.ts).

## Whitelist Pattern Matching

Wildcards in whitelist rules are converted to RegExp:

- `*` matches any characters except `/`
- `**` matches any characters including `/`
- `?` matches any single character
- Patterns are matched against hostname + path (protocol stripped)

See [src/shared/utils/whitelist.ts](src/shared/utils/whitelist.ts).

## Debugging

Set `DEBUG = true` in [src/shared/constants/index.ts](src/shared/constants/index.ts) to enable console logging.

Logs are prefixed with `[EyeShift][ModuleName]` for easy filtering.
