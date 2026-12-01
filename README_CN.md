<div align="center">

<img src="./docs/assets/logo.svg" alt="InkSpark" width="64" height="64" />

# InkSpark · 墨光

在文档编辑器中直接将文字转换为可编辑的 SVG 信息图和 PowerPoint 幻灯片。  
本地优先的开源 Web 应用，支持 BYOK / 本地 Ollama，并内置面向 Claude Code、Cursor 与 Antigravity 的 MCP Server。

[在线体验](https://inkspark-nine.vercel.app) · [English](./README.md) · [简体中文](./README_CN.md)

[![在线体验](https://img.shields.io/badge/在线体验-inkspark--nine.vercel.app-4F46E5.svg?style=flat-square)](https://inkspark-nine.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)
[![Built with AntV Infographic](https://img.shields.io/badge/Engine-AntV%20Infographic-green.svg?style=flat-square)](https://github.com/antvis/infographic)
[![MCP Server](https://img.shields.io/badge/MCP-stdio-black.svg?style=flat-square)](#mcp-server)

</div>

<p align="center">
  <img src="./docs/assets/hero-zh.png" alt="InkSpark 中文界面预览" width="100%" />
</p>

## 简介

InkSpark 基于 [TipTap](https://tiptap.dev/) 富文本编辑器和蚂蚁开源的 [`@antv/infographic`](https://github.com/antvis/infographic) 矢量渲染引擎构建。你可以直接粘贴笔记、文章或大纲，点击段落左侧的触发图标或划选文字，即可在正文下方生成可编辑的矢量信息图。

整个应用纯前端运行，无需搭建后端。未配置 API Key 时可直接通过内置本地解析引擎试玩，也可以填入自己的 OpenAI 兼容接口或连接本地 Ollama 模型。

## 主要功能

- **文档流内联生图**：悬停段落左侧一键生成、划选文本浮窗生成，以及「全文配图」自动为未配图段落补充图解。
- **28 套结构化版式**：同一份数据可在流程箭头、时间轴、纵向路线图、金字塔、漏斗、2×2 卡片网格、SWOT、左右对比、思维导图与柱状/环形图之间无损切换，无需重调模型。
- **所见即所得编辑**：支持双击画布直接改字、打开可视化节点面板增删排序节点并更换 24 枚内置离线图标，也支持直接修改底层 AntV DSL 代码。
- **多轮对话微调与版本历史**：针对单张图表输入自然语言修改指令（如增删节点、精简文案、切换结构），支持按版本撤销与重做。
- **风格与画幅预设**：内置现代、手绘（霞鹜文楷 + Rough 笔触）、暗黑 3 种风格，6 套配色方案，以及自适应、16:9 PPT、3:4 小红书、2.35:1 封面、1:1 方形和透明背景选项。
- **多种格式导出**：支持一键复制高清 PNG、下载 3× PNG、导出可编辑矢量 SVG、导出 Markdown，以及导出双页 `.pptx`（第 1 页为原生可编辑 PPT 形状与文本框，第 2 页为 3× 渲染图）。
- **内置独立 MCP Server**：基于 `@antv/infographic/ssr` 在 Node.js 中直接生成独立 `.svg` 文件（无需无头浏览器），可接入 Claude Code、Cursor 与 Antigravity。

## 效果预览

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/workflow-sketch.svg" alt="InkSpark MCP 生成的手绘 SVG" width="100%" />
      <p align="center"><sub>通过 <code>inkspark-mcp</code> 在 Node 端直接渲染的手绘 SVG</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/architecture.svg" alt="InkSpark 架构图" width="100%" />
      <p align="center"><sub>使用 AntV Infographic SSR 直出的架构树图</sub></p>
    </td>
  </tr>
</table>

## 快速开始

### 本地运行

```bash
git clone https://github.com/jxzd123452/inkspark.git
cd inkspark
npm install --legacy-peer-deps
npm run dev
```

打开 `http://127.0.0.1:5173`，应用内置 3 份中英文示例文档，无需填 Key 即可直接体验编辑、切换版式与导出。

### Docker 部署

```bash
docker build -t inkspark .
docker run -d -p 8080:80 --name inkspark inkspark
```

访问 `http://localhost:8080`。

## MCP Server

项目在 [`mcp/server.mjs`](./mcp/server.mjs) 提供了标准的 stdio MCP Server，可在 Claude Code、Cursor 或 Antigravity 中直接调用并将 `.svg` 写入项目目录：

```json
{
  "mcpServers": {
    "inkspark": {
      "command": "node",
      "args": ["/你的绝对路径/inkspark/mcp/server.mjs"]
    }
  }
}
```

提供三个工具：`list_infographic_templates`、`render_infographic_svg`、`generate_infographic_dsl`。

## 支持的模型配置（BYOK）

API Key 仅保存在浏览器 `localStorage` 中，直接请求你配置的服务商地址。支持所有 OpenAI 兼容接口，内置快捷预设包括：**DeepSeek、硅基流动、阿里云百炼（通义千问）、月之暗面（Kimi）、Google Gemini、OpenAI、OpenRouter、本地 Ollama**。

## 致谢与许可

- 核心依赖 [`@antv/infographic`](https://github.com/antvis/infographic)、[TipTap](https://tiptap.dev/) 与 [PptxGenJS](https://gitbrent.github.io/PptxGenJS/)；
- 采用 [MIT License](./LICENSE) 开源，欢迎提 Issue 和 Pull Request。
