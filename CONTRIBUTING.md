# Contributing to InkSpark

Thank you for considering contributing to **InkSpark**!

## Development Setup

```bash
npm install --legacy-peer-deps
npm run dev
```

Before opening a Pull Request, please verify TypeScript and production build pass cleanly:

```bash
npm run build
```

## Great First Contributions

- **New Curated Templates**: Add tested `@antv/infographic` templates to `src/lib/templates.ts` and `mcp/server.mjs`.
- **New Offline Vector Icons**: Add minimalist 24×24 SVG icons with `xmlns="http://www.w3.org/2000/svg"` to `src/lib/icons.ts`.
- **Color Palettes & Themes**: Add new editorial palettes to `src/lib/themes.ts`.
- **Localization**: Extend `src/lib/i18n.ts` to support additional languages (Japanese, Korean, Spanish, etc.).
- **MCP & Ecosystem**: Improve `mcp/server.mjs` or build browser/Obsidian companion plugins.
