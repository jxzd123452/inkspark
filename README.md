<div align="center">

<img src="./docs/assets/logo.svg" alt="InkSpark" width="64" height="64" />

# InkSpark

Turn plain text into editable SVG infographics and PowerPoint slides directly inside a document editor.  
Local-first web app with BYOK / Ollama support and an MCP server for Claude Code, Cursor, and Antigravity.

[Live Demo](https://inkspark-nine.vercel.app) · [English](./README.md) · [简体中文](./README_CN.md)

[![Live Demo](https://img.shields.io/badge/Demo-inkspark--nine.vercel.app-4F46E5.svg?style=flat-square)](https://inkspark-nine.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)
[![Built with AntV Infographic](https://img.shields.io/badge/Engine-AntV%20Infographic-green.svg?style=flat-square)](https://github.com/antvis/infographic)
[![MCP Server](https://img.shields.io/badge/MCP-stdio-black.svg?style=flat-square)](#mcp-server)

</div>

<p align="center">
  <img src="./docs/assets/hero-en.png" alt="InkSpark editor and inline infographic generation" width="100%" />
</p>

## Overview

InkSpark combines a [TipTap](https://tiptap.dev/) document editor with the open-source [`@antv/infographic`](https://github.com/antvis/infographic) rendering engine. Write or paste notes, click the gutter spark icon next to any paragraph (or highlight text), and insert an editable vector diagram directly beneath it.

Everything runs in the browser with no backend server required. You can try it immediately with the built-in local parser (no API key needed), or connect your own OpenAI-compatible provider or local Ollama instance.

## Features

- **Inline document workflow** — Hover any paragraph to generate a diagram below it, highlight specific text, or run whole-document auto-illustration.
- **28 layout templates** — Switch the same structured content between process flows, timelines, vertical roadmaps, pyramids, funnels, 2×2 grids, SWOT, side-by-side comparisons, mindmaps, and bar/donut charts without regenerating.
- **Direct visual editing** — Double-click text directly on the SVG canvas, use the visual node editor (add, delete, reorder nodes, pick from 24 bundled offline SVG icons), or edit the underlying AntV DSL directly.
- **Conversational refinement & history** — Refine an existing diagram with natural language instructions (e.g., add a step, shorten labels, switch to a funnel) with full Undo/Redo version history.
- **Styles & aspect ratios** — Toggle between Clean, Hand-Drawn (`rough` sketch), and Dark themes across 6 color palettes, with presets for Auto, 16:9 slides, 3:4 social cards, 2.35:1 banners, 1:1 squares, and transparent backgrounds.
- **Flexible exports** — Copy HD PNG to clipboard, download 3× PNG, export editable SVG, export Markdown, or export a 2-slide `.pptx` file (Slide 1 with natively editable PowerPoint shapes and text; Slide 2 with the 3× rendered visual).
- **Standalone MCP server** — Render standalone `.svg` files directly in Node.js via `@antv/infographic/ssr` (no headless browser required) from Claude Code, Cursor, or Antigravity.

## Examples

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/workflow-sketch.svg" alt="Hand-drawn SVG rendered by InkSpark MCP" width="100%" />
      <p align="center"><sub>Hand-drawn sketch SVG rendered directly in Node via <code>inkspark-mcp</code></sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/architecture.svg" alt="InkSpark architecture diagram" width="100%" />
      <p align="center"><sub>Architecture tree rendered with AntV Infographic SSR</sub></p>
    </td>
  </tr>
</table>

## Quick Start

### Run locally

```bash
git clone https://github.com/jxzd123452/inkspark.git
cd inkspark
npm install --legacy-peer-deps
npm run dev
```

Open `http://127.0.0.1:5173`. Sample Chinese and English documents are included so you can test editing, layout switching, and exports right away without configuring an API key.

### Docker

```bash
docker build -t inkspark .
docker run -d -p 8080:80 --name inkspark inkspark
```

Open `http://localhost:8080`.

## MCP Server

InkSpark includes a stdio MCP server at [`mcp/server.mjs`](./mcp/server.mjs) powered by `@modelcontextprotocol/sdk` and `@antv/infographic/ssr`.

Add it to your Claude Code, Cursor, or Antigravity MCP configuration:

```json
{
  "mcpServers": {
    "inkspark": {
      "command": "node",
      "args": ["/absolute/path/to/inkspark/mcp/server.mjs"]
    }
  }
}
```

### Tools

| Tool | Description |
| :--- | :--- |
| `list_infographic_templates` | Lists available templates, palettes, and style modes (optionally filtered by category). |
| `render_infographic_svg` | Renders a standalone `.svg` directly in Node.js and optionally writes it to `outputPath`. |
| `generate_infographic_dsl` | Serializes structured nodes into AntV Infographic DSL syntax. |

## Supported AI Providers (BYOK)

API keys are stored only in browser `localStorage` and requests are sent directly from the client to your configured endpoint. Any OpenAI-compatible Chat Completions API works; built-in presets include:

- **DeepSeek** (`deepseek-chat`)
- **SiliconFlow** (`Qwen/Qwen2.5-72B-Instruct`, `DeepSeek-V3`)
- **Alibaba DashScope** (`qwen-plus`)
- **Moonshot Kimi** (`moonshot-v1-8k`)
- **Google Gemini** (`gemini-2.5-flash` via OpenAI-compatible endpoint)
- **OpenAI** (`gpt-4o-mini`, `gpt-4o`)
- **OpenRouter** (`google/gemini-2.5-flash`, `anthropic/claude-sonnet-4`)
- **Ollama** (`qwen2.5:7b` at `http://localhost:11434/v1` for offline use)

## Development

```bash
npm run dev        # Start Vite dev server
npm run typecheck  # Run TypeScript compiler check
npm run build      # Type-check and build production bundle to dist/
npm run mcp        # Start the stdio MCP server
```

## Roadmap

- [x] Document editor with gutter trigger, text-selection menu, and auto-illustrate
- [x] 28 layout templates with instant switching, 6 palettes, and 3 visual styles
- [x] Multi-turn refinement and per-card Undo/Redo version history
- [x] Visual node editor with 24 offline geometric SVG icons
- [x] Progressive streaming rendering (SSE for BYOK + local parser)
- [x] Editable `.pptx`, 3× PNG, SVG, clipboard copy, and Markdown export
- [x] Standalone stdio MCP server with SSR SVG rendering
- [ ] Browser extension for highlighting web text into diagrams
- [ ] Obsidian plugin
- [ ] `.excalidraw` export

## Acknowledgments & License

- Built on [`@antv/infographic`](https://github.com/antvis/infographic), [TipTap](https://tiptap.dev/), and [PptxGenJS](https://gitbrent.github.io/PptxGenJS/).
- Licensed under the [MIT License](./LICENSE). See [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines.
