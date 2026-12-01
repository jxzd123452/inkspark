<div align="center">

<img src="./docs/assets/logo.svg" alt="InkSpark 墨光 Logo" width="72" height="72" />

# InkSpark · 墨光

**开源、本地优先的 Napkin AI 替代方案 —— 选中任意一段文字，3 秒生成可编辑的高清 SVG 与原生 PPT 信息图。**

[English](./README.md) · [简体中文](./README_CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-4F46E5.svg?style=flat-square)](./LICENSE)
[![Engine: AntV Infographic](https://img.shields.io/badge/Engine-AntV%20Infographic-059669.svg?style=flat-square)](https://github.com/antvis/infographic)
[![MCP Server](https://img.shields.io/badge/MCP-Ready-F59E0B.svg?style=flat-square)](#-mcp-server接入-claude-code--cursor--antigravity)
[![Zero-Key Mode](https://img.shields.io/badge/免%20Key%20试玩-开箱即用-18181B.svg?style=flat-square)](#-快速开始)

<br />

<img src="./docs/assets/hero-studio.png" alt="InkSpark 墨光工作室界面" width="100%" />

</div>

---

## ⚡ 为什么做 InkSpark（墨光）？

做 PPT、写公众号/小红书、写技术架构文档时，想把枯燥的文字变成高颜值信息图，往往只有两个痛苦选择：要么手写丑陋生硬的 Mermaid 代码，要么每月花 **\$12～\$30** 订阅海外闭源 SaaS（免费版强带水印，还要把敏感文档上传到海外云端）。

**InkSpark（墨光）** 将 Napkin 式写作画布与蚂蚁开源的 [`@antv/infographic`](https://github.com/antvis/infographic) 矢量引擎结合：**永久免费、零水印、中文排版优化、支持原生可编辑 `.pptx`、纯本地 BYOK/Ollama 隐私保护，并内置 MCP Server 直连 AI 编程工具。**

| 对比维度 | **InkSpark 墨光（开源）** | **Napkin AI**（\$12～\$30/月） | **Mermaid** |
| :--- | :---: | :---: | :---: |
| **永久免费 + 零水印高清导出** | ✅ 全部免费无水印 | ❌ 免费版强带水印 | ✅ |
| **悬停 `⚡` / 划词一键生图** | ✅ Napkin 同款丝滑交互 | ✅ | ❌ 只能手写代码 |
| **单图多轮 AI 对话微调 + 撤销重做** | ✅ 内置版本历史栈 | ✅ | ❌ |
| **零代码可视化节点编辑 + 换图标** | ✅ 内置 24 枚离线图标 | ✅ | ❌ |
| **手绘（霞鹜文楷）/ 现代 / 暗黑风格** | ✅ 一键切换 + 6 套配色 | ✅ | ⚠️ 样式单一 |
| **导出原生可编辑 `.pptx`** | ✅ 免费（双页交付） | 💰 仅付费版支持 | ❌ |
| **小红书 3:4 / PPT 16:9 / 公众号封面** | ✅ 一键切画幅 + 透明底 | ⚠️ 需手动调整 | ❌ |
| **数据隐私（BYOK + 本地 Ollama）** | ✅ 纯前端无后端服务器 | ❌ 强制上传云端 | ✅ |
| **内置 MCP Server（零浏览器直出 SVG）** | ✅ Claude Code / Cursor | ❌ | ⚠️ 需第三方 |

---

## ✨ 核心特性与效果展示

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>文档流内联成图 & 一键换装</strong></p>
      <img src="./docs/assets/studio-flow.png" alt="InkSpark 箭头流程信息图" width="100%" />
      <p align="center"><sub>28 套精选商业模板免重调 AI 一键切换，双击画布直接改字，一键复制高清图贴进微信/飞书/PPT。</sub></p>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>内置 MCP 零浏览器直出的手绘 SVG</strong></p>
      <img src="./docs/assets/workflow-sketch.svg" alt="InkSpark MCP 手绘 SVG" width="100%" />
      <p align="center"><sub>由 <code>inkspark-mcp</code> 在 Node 中直接渲染输出，支持让 Claude Code / Cursor 自动给项目写配图。</sub></p>
    </td>
  </tr>
</table>

- **⚡ 悬停与划词生图 + 全文自动配图**：鼠标悬停任意段落点左侧 `⚡`，或划选任意文本，甚至点击顶部 **「全文配图」** 自动扫描整篇长文批量配图。
- **🌊 流式逐节点生长动画**：实时看着信息图从第 1 个节点逐个长出来（BYOK 支持真实 SSE 流式渲染，免 Key 模式自带流畅动画）。
- **✨ 多轮 AI 对话微调 + 版本历史**：不满意直接打字说“加一个第五步：持续复盘”、“改成转化漏斗图”、“精简文案”，随时点 **撤销 / 重做** 回退历史版本。
- **🎛️ 零代码可视化节点编辑器**：无需懂任何 DSL 语法，直接增删节点、上下调序、点图标弹窗从 24 枚离线几何图标中一键替换。
- **📊 全套专业导出**：一键**复制高清 PNG**、下载 **3× 透明底 PNG**、**Figma/PPT 可编辑 SVG**、**双页原生可编辑 `.pptx`**（第 1 页全原生可编辑形状+文本框，第 2 页 3× 超清渲染图）以及 **Markdown**。
- **🔒 免 Key 开箱即玩 + 国产大模型一键预设**：首页自带免 Key 本地智能解析引擎与 3 份中英文示例文档；填自己的 Key 时内置 **DeepSeek、硅基流动、通义千问、Kimi、Gemini、OpenAI、OpenRouter、本地 Ollama** 9 项快捷配置，Key 仅保存在浏览器 `localStorage`。

---

## 🚀 快速开始

### 1. 本地运行（零配置）

```bash
git clone https://github.com/jxzd123452/inkspark.git
cd inkspark
npm install --legacy-peer-deps
npm run dev
```

浏览器打开 `http://127.0.0.1:5173`，无需注册和 API Key 即可立即试玩。

### 2. Docker 一键私有化部署

```bash
docker build -t inkspark .
docker run -d -p 8080:80 --name inkspark inkspark
```

访问 `http://localhost:8080`。

---

## 🔌 MCP Server（接入 Claude Code / Cursor / Antigravity）

将 InkSpark MCP Server 写入你的 AI 编程工具配置，即可让 Agent 在写完架构文档或 README 后，零浏览器直接把高清 `.svg` 信息图写入项目 `docs/` 目录：

```json
{
  "mcpServers": {
    "inkspark": {
      "command": "node",
      "args": ["/你的路径/inkspark/mcp/server.mjs"]
    }
  }
}
```

内置 3 个工具：`list_infographic_templates`、`render_infographic_svg`、`generate_infographic_dsl`。

---

## 🏗️ 技术架构

<div align="center">
  <img src="./docs/assets/architecture.svg" alt="InkSpark 架构图" width="90%" />
</div>

*(上方架构图即由 InkSpark 自带渲染引擎直接生成)*

---

## 🙏 致谢与协议

- 底层渲染引擎基于开源项目 [`@antv/infographic`](https://github.com/antvis/infographic) 与 [TipTap](https://tiptap.dev/)；
- 产品交互灵感致敬 [Napkin AI](https://www.napkin.ai/)；
- 本项目采用 [MIT License](./LICENSE) 开源，欢迎提 Issue 与 PR！
