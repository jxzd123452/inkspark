<div align="center">

<img src="./docs/assets/logo.svg" alt="InkSpark Logo" width="72" height="72" />

# InkSpark

**Open-source, local-first Napkin AI alternative — Turn plain text into studio-grade, editable SVG & PowerPoint infographics in seconds.**

[English](./README.md) · [简体中文](./README_CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-4F46E5.svg?style=flat-square)](./LICENSE)
[![Engine: AntV Infographic](https://img.shields.io/badge/Engine-AntV%20Infographic-059669.svg?style=flat-square)](https://github.com/antvis/infographic)
[![MCP Server](https://img.shields.io/badge/MCP-Ready-F59E0B.svg?style=flat-square)](#-mcp-server-for-claude-code--cursor--antigravity)
[![Zero-Key Mode](https://img.shields.io/badge/Try%20Now-Zero%20API%20Key-18181B.svg?style=flat-square)](#-quick-start)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6.svg?style=flat-square)](https://www.typescriptlang.org/)

<br />

<img src="./docs/assets/hero-studio.png" alt="InkSpark Studio Interface with AI Refine Bar" width="100%" />

</div>

---

## ⚡ Why InkSpark?

Most text-to-diagram tools trap you between ugly rigid code syntax (Mermaid) or expensive closed SaaS subscriptions (\$12–\$30/mo with watermarks on free plans and mandatory cloud uploads).

**InkSpark** pairs a Napkin-style inline writing workspace with the open-source [`@antv/infographic`](https://github.com/antvis/infographic) vector engine — **100% free, zero watermark, local-first privacy, native `.pptx` export, and a built-in MCP Server for AI coding agents.**

| Feature | **InkSpark (Open Source)** | **Napkin AI** (`$12–$30/mo`) | **Mermaid** |
| :--- | :---: | :---: | :---: |
| **Free & Zero Watermark Exports** | ✅ Always | ❌ Free plan adds watermark | ✅ |
| **Inline Hover `⚡` & Highlight-to-Visual** | ✅ Napkin-style canvas | ✅ | ❌ Code only |
| **Multi-Turn AI Refinement + Undo/Redo** | ✅ Built-in version stack | ✅ | ❌ |
| **Zero-Code Visual Node & Icon Editor** | ✅ 24 offline vector icons | ✅ | ❌ |
| **Hand-Drawn Sketch / Clean / Dark Styles** | ✅ 1-click toggle | ✅ | ⚠️ Limited |
| **Native Editable PowerPoint (`.pptx`)** | ✅ Free (2-slide deck) | 💰 Paid plans only | ❌ |
| **3× Transparent PNG & Editable SVG** | ✅ Free | 💰 SVG is paid only | ⚠️ Basic |
| **Local-First Privacy (BYOK + Ollama)** | ✅ Zero backend server | ❌ Cloud-only | ✅ |
| **Built-in MCP Server (Zero Browser SSR)** | ✅ Claude Code / Cursor | ❌ | ⚠️ Third-party |

---

## ✨ Visual Showcase

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>Inline Document Studio & Instant Exports</strong></p>
      <img src="./docs/assets/studio-flow.png" alt="InkSpark Studio Flow Card" width="100%" />
      <p align="center"><sub>Switch across 28 curated layouts, 6 palettes, Clean/Sketch/Dark styles, and 5 aspect ratios (16:9 PPT, 3:4 Social, 2.35:1 Banner, 1:1) in 1 click.</sub></p>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>Hand-Drawn SVG Rendered Directly by MCP</strong></p>
      <img src="./docs/assets/workflow-sketch.svg" alt="Hand-drawn SVG rendered by InkSpark MCP" width="100%" />
      <p align="center"><sub>Generated directly to disk in Node.js via <code>inkspark-mcp</code> (<code>@antv/infographic/ssr</code>) — zero headless browser needed.</sub></p>
    </td>
  </tr>
</table>

### Key Capabilities

- **⚡ Hover & Highlight to Spark** — Hover any paragraph and click the left-margin `⚡` icon, highlight text, or run **Auto-Illustrate** across your entire document.
- **🌊 Progressive Streaming Canvas** — Watch infographics visibly draw node-by-node as tokens stream in (real SSE for BYOK LLMs + animated progressive draw in Zero-Key mode).
- **✨ Multi-Turn AI Refinement + Version History** — Refine any visual conversationally (*"Add a 5th step"*, *"Switch to funnel"*, *"Make labels concise"*) with full Undo / Redo version snapshots (`v1/2`).
- **🎛️ Zero-Code Visual Node & Icon Editor** — Edit titles, add/delete/reorder nodes (including nested comparison & mindmap children), and swap from 24 bundled offline geometric icons with 1 click.
- **📊 Commercial-Grade Exports** — 1-click **Copy HD PNG** to clipboard, **3× Transparent PNG**, **Editable Vector SVG** (Figma/Keynote ready), **Native Editable `.pptx`** (Slide 1: editable PowerPoint shapes & text + Slide 2: 3× HD render), and **Markdown**.
- **🔒 Zero-Key Sandbox + Privacy-First BYOK** — Works immediately with zero API key via our local smart parser, or connect **DeepSeek, SiliconFlow, Qwen, Kimi, Google Gemini, OpenAI, OpenRouter, or local Ollama**. Keys stay strictly in browser `localStorage`.

---

## 🚀 Quick Start

### 1. Local Development (Zero Setup)

```bash
git clone https://github.com/jxzd123452/inkspark.git
cd inkspark
npm install --legacy-peer-deps
npm run dev
```

Open `http://127.0.0.1:5173` — pre-loaded with interactive Chinese & English showcase documents ready to edit right away.

### 2. Docker Self-Hosting

```bash
docker build -t inkspark .
docker run -d -p 8080:80 --name inkspark inkspark
```

Visit `http://localhost:8080`.

### 3. One-Click Static Hosting (Vercel / Cloudflare Pages)

InkSpark is a pure client-side Vite app with zero backend database required:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install --legacy-peer-deps`

---

## 🔌 MCP Server (For Claude Code / Cursor / Antigravity)

Connect InkSpark directly to your AI coding agent so it can turn codebases, specs, or PRDs into crisp standalone `.svg` infographics saved straight to your repository `docs/` (zero Chromium/Playwright overhead):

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

**Exposed MCP Tools:**
- `list_infographic_templates` — Discover 24+ curated templates, palettes, and styles.
- `render_infographic_svg` — Render a standalone `.svg` directly in Node (`@antv/infographic/ssr`) and save to `outputPath`.
- `generate_infographic_dsl` — Generate clean AntV Infographic DSL for Markdown or InkSpark Studio.

> **Example prompt in Claude Code / Cursor:**
> *"Analyze this repository's architecture, call `inkspark`'s `render_infographic_svg` tool in `hand-drawn` style, save it to `docs/architecture.svg`, and embed it in `README.md`."*

---

## 🏗️ Architecture

<div align="center">
  <img src="./docs/assets/architecture.svg" alt="InkSpark Architecture Diagram" width="90%" />
</div>

*(This diagram was rendered directly by InkSpark's own SSR engine.)*

---

## 🤖 Supported BYOK AI Providers

All endpoints use standard OpenAI-compatible Chat Completions (SSE streaming supported) directly from your browser:

| Provider | Default Model | Highlights |
| :--- | :--- | :--- |
| **DeepSeek** | `deepseek-chat` | Best price-performance for bilingual structuring |
| **SiliconFlow** | `Qwen/Qwen2.5-72B-Instruct` | Ultra-fast access in mainland China |
| **Alibaba DashScope** | `qwen-plus` | Enterprise OpenAI-compatible Qwen endpoint |
| **Moonshot Kimi** | `moonshot-v1-8k` | Strong long-document summarization |
| **Google Gemini** | `gemini-2.5-flash` | Fast structured JSON & multilingual quality |
| **OpenAI** | `gpt-4o-mini` | Reliable global baseline |
| **OpenRouter** | `google/gemini-2.5-flash` | Unified access to 100+ frontier models |
| **Ollama (Local)** | `qwen2.5:7b` | 100% air-gapped, offline privacy |

---

## 🗺️ Roadmap

- [x] Napkin-style TipTap inline editor with left-gutter `⚡` trigger & selection BubbleMenu
- [x] 28 curated AntV Infographic templates + 1-click variant switching
- [x] Multi-turn conversational AI refinement + Undo/Redo version history stack
- [x] Zero-code Visual Node Editor + 24 offline geometric SVG icon picker
- [x] Progressive node-by-node streaming render (BYOK SSE + Zero-Key mode)
- [x] Native editable `.pptx`, 3× Transparent PNG, Clipboard Copy, Vector SVG, and Markdown export
- [x] Standalone stdio MCP Server (`@antv/infographic/ssr`) for Claude Code / Cursor / Antigravity
- [ ] Chrome / Edge extension for highlight-to-infographic on any webpage
- [ ] Obsidian plugin for inline note visualization
- [ ] Bidirectional `.excalidraw` export

---

## 🤝 Contributing & Credits

Contributions, new template presets, and localization PRs are warmly welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) to get started.

- Powered by the open-source [`@antv/infographic`](https://github.com/antvis/infographic) engine and [TipTap](https://tiptap.dev/).
- Inspired by [Napkin AI](https://www.napkin.ai/).
- Released under the [MIT License](./LICENSE).

<div align="center">
  <br />
  <strong>If InkSpark saves you time making slides or articles, consider giving it a ⭐ on GitHub!</strong>
</div>
