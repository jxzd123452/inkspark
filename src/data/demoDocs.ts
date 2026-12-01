import type { InkDocument, InfographicBlockAttrs } from '@/types';
import { buildInfographicDsl } from '@/lib/dsl';

function makeBlock(
  attrs: Omit<InfographicBlockAttrs, 'customDsl'>,
): Record<string, unknown> {
  return {
    type: 'infographicBlock',
    attrs: {
      ...attrs,
      customDsl: buildInfographicDsl(attrs.templateId, attrs.structuredData),
    },
  };
}

export function createDemoDocuments(): InkDocument[] {
  const now = Date.now();

  const doc1VisualA: Omit<InfographicBlockAttrs, 'customDsl'> = {
    id: 'demo-vis-1',
    sourceText:
      '打造高口碑开源产品的四个核心步骤：第一，从海外已验证的付费刚需中锁定痛点；第二，用 14 天打磨出零配置可试玩的 MVP；第三，通过高颜值 GIF 与双语文档引爆首波传播；第四，持续倾听社区 Issue 形成复利生态。',
    templateId: 'list-row-horizontal-icon-arrow',
    category: 'sequence',
    styleMode: 'clean',
    paletteId: 'mckinsey-indigo',
    aspectRatio: 'auto',
    transparentBg: false,
    structuredData: {
      category: 'sequence',
      title: '开源爆款产品的四步冷启动路径',
      desc: '从痛点洞察到社区自传播的高杠杆打法',
      items: [
        {
          label: '1. 锁定刚需',
          desc: '对标高价闭源痛点，切入清晰差异化缝隙',
          icon: 'target',
        },
        {
          label: '2. 极速 MVP',
          desc: '两周打磨核心闭环，免注册打开即能试玩',
          icon: 'rocket',
        },
        {
          label: '3. 视觉引爆',
          desc: '8 秒动图 + 双语文档，多平台同步冷启动',
          icon: 'spark',
        },
        {
          label: '4. 社区复利',
          desc: '高频响应 Issue 与 PR，沉淀真实开发者口碑',
          icon: 'loop',
        },
      ],
    },
  };

  const doc1VisualB: Omit<InfographicBlockAttrs, 'customDsl'> = {
    id: 'demo-vis-2',
    sourceText:
      '传统手绘配图 vs InkSpark 智能成图对比：传统方式需要打开多个软件手调对齐、耗时 40 分钟、文字一改就爆版；InkSpark 划线 3 秒生成矢量信息图、双击就地改字、一键切手绘与商务风并导出高清 PNG/SVG。',
    templateId: 'compare-binary-horizontal-badge-card-vs',
    category: 'compare',
    styleMode: 'hand-drawn',
    paletteId: 'editorial-morandi',
    aspectRatio: 'auto',
    transparentBg: false,
    structuredData: {
      category: 'compare',
      title: '传统配图 vs 墨光',
      desc: '3 秒取代 40 分钟手调排版',
      items: [
        {
          label: '传统手绘配图',
          icon: 'clock',
          children: [
            { label: '耗时耗力', desc: '反复调对齐与配色，一张图耗费半小时以上', icon: 'clock' },
            { label: '修改困难', desc: '正文增删两句话，整张图就得推倒重排', icon: 'gear' },
            { label: '审美焦虑', desc: '默认流程图僵硬生硬，缺乏杂志级质感', icon: 'doc' },
          ],
        },
        {
          label: 'InkSpark 墨光',
          icon: 'spark',
          children: [
            { label: '划线 3 秒出图', desc: '选中任意段落，实时长出多套高颜值候选版式', icon: 'rocket' },
            { label: '矢量所见即所得', desc: '双击画布直接改字，一键切换手绘/暗黑/商务风', icon: 'palette' },
            { label: '高清无损导出', desc: '支持 3x 透明 PNG 与可编辑 SVG，直贴 PPT', icon: 'check' },
          ],
        },
      ],
    },
  };

  const doc2Visual: Omit<InfographicBlockAttrs, 'customDsl'> = {
    id: 'demo-vis-3',
    sourceText:
      '高质量信息图的四大设计原则：视觉层次清晰、单点字数克制、色彩克制统一、结构匹配逻辑。',
    templateId: 'list-grid-candy-card-lite',
    category: 'list',
    styleMode: 'clean',
    paletteId: 'sunset-coral',
    aspectRatio: '3:4',
    transparentBg: false,
    structuredData: {
      category: 'list',
      title: '高赞知识卡片的 4 条黄金法则',
      desc: '让读者 3 秒看懂、顺手点赞收藏的视觉秘诀',
      items: [
        {
          label: '一图一核心',
          desc: '每张图只讲清一个逻辑关系，拒绝信息堆砌',
          icon: 'target',
        },
        {
          label: '字数强克制',
          desc: '标题不超过 8 字，正文提炼为短句与关键词',
          icon: 'doc',
        },
        {
          label: '结构配语义',
          desc: '流程用箭头，利弊用双栏，层级用金字塔或导图',
          icon: 'layers',
        },
        {
          label: '配色显质感',
          desc: '主色配中性留白，优先选择莫兰迪或高对比色系',
          icon: 'palette',
        },
      ],
    },
  };

  const doc3VisualFlow: Omit<InfographicBlockAttrs, 'customDsl'> = {
    id: 'demo-vis-4a',
    sourceText:
      'From Rough Notes to Editable Slides: Paste meeting notes or specs, click Spark to generate structured SVG layouts, refine labels or swap icons inline, and export 3x PNG, SVG, or native PowerPoint.',
    templateId: 'list-row-horizontal-icon-arrow',
    category: 'sequence',
    styleMode: 'clean',
    paletteId: 'mckinsey-indigo',
    aspectRatio: 'auto',
    transparentBg: false,
    structuredData: {
      category: 'sequence',
      title: 'From Rough Notes to Editable Slides',
      desc: 'Inline document-to-infographic workflow running locally in your browser',
      items: [
        {
          label: '1. Write or Paste',
          desc: 'Drop notes, PRDs, or rough outlines into the editor',
          icon: 'doc',
        },
        {
          label: '2. Click Spark',
          desc: 'Stream structured vector layouts directly below text',
          icon: 'spark',
        },
        {
          label: '3. Edit & Refine',
          desc: 'Double-click text, swap icons, or chat to iterate',
          icon: 'palette',
        },
        {
          label: '4. Export Anywhere',
          desc: 'Copy 3x PNG, vector SVG, or native editable .pptx',
          icon: 'rocket',
        },
      ],
    },
  };

  const doc3Visual: Omit<InfographicBlockAttrs, 'customDsl'> = {
    id: 'demo-vis-4',
    sourceText:
      'Modern local-first AI architecture consists of four clean layers: Input Editor, Intent Router, Declarative SVG Engine, and Portable Export Layer.',
    templateId: 'hierarchy-mindmap-branch-gradient-capsule-item',
    category: 'hierarchy',
    styleMode: 'clean',
    paletteId: 'emerald-tech',
    aspectRatio: 'auto',
    transparentBg: false,
    structuredData: {
      category: 'hierarchy',
      title: 'InkSpark Studio Architecture',
      desc: 'Local-first, privacy-preserving visual pipeline',
      items: [
        {
          label: 'Editor Layer',
          desc: 'TipTap ProseMirror rich document canvas',
          icon: 'doc',
          children: [
            { label: 'Selection Spark' },
            { label: 'Gutter Quick Trigger' },
          ],
        },
        {
          label: 'AI Pipeline',
          desc: 'BYOK LLM & zero-key smart parser',
          icon: 'brain',
          children: [
            { label: 'Intent Classification' },
            { label: 'Strict Length Budget' },
          ],
        },
        {
          label: 'SVG Engine',
          desc: 'AntV Infographic + offline vector icons',
          icon: 'palette',
          children: [
            { label: '28+ Curated Layouts' },
            { label: 'Inline Double-Click Edit' },
          ],
        },
        {
          label: 'Export Kit',
          desc: '3x HD PNG, editable SVG & Markdown',
          icon: 'rocket',
          children: [
            { label: '1-Click Clipboard Copy' },
            { label: 'Transparent Background' },
          ],
        },
      ],
    },
  };

  return [
    {
      id: 'doc-zh-growth',
      title: '开源产品的冷启动与视觉表达',
      tag: '中文示例',
      isDemo: true,
      createdAt: now - 3600_000 * 5,
      updatedAt: now - 60_000,
      content: {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: '开源产品的冷启动与视觉表达' }],
          },
          {
            type: 'blockquote',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: '👋 欢迎来到 InkSpark（墨光）！把鼠标移到任意段落左侧，点击出现的 ⚡ 闪电按钮，或直接划选一段文字，即可 3 秒生成可编辑的高清矢量信息图。下方图表均可双击直接改字、一键换版式与配色。',
                  },
                ],
              },
            ],
          },
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: '一、打造爆款开源工具的四步冷启动' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: '很多开发者写出了非常扎实的代码，却在 GitHub 上长期停留在几十个 Star。真正能迅速破圈的独立开源项目，往往遵循四个清晰步骤：首先锁定海外已验证但付费昂贵的刚需痛点；其次用两周做出零门槛、免注册就能试玩的 MVP；接着用 8 秒动图配合双语文档在多平台引爆视觉传播；最后靠高频响应社区反馈滚出口碑复利。',
              },
            ],
          },
          makeBlock(doc1VisualA),
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: '二、为什么视觉图解比纯文字强十倍？' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: '传统配图方式需要打开专业设计软件反复拖拽对齐、动辄耗费 40 分钟，正文稍微改动就会爆版；而 InkSpark 支持划线 3 秒生成多套候选矢量图，双击画布即可就地微调文字，并一键切换手绘、商务与暗黑风格，直接复制高清图贴进 PPT、公众号或飞书文档。',
              },
            ],
          },
          makeBlock(doc1VisualB),
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: '三、现在就亲自试一试！（点左侧 ⚡ 生成）' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: '一个高效的 AI 团队增长闭环由四个核心环节构成：用户洞察发现真实高频痛点；快速原型验证核心交互价值；数据埋点量化留存与转化漏斗；自动化工作流持续放大内容产能并反哺下一轮洞察。',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'doc-zh-xhs',
      title: '小红书 & 公众号高赞知识卡片',
      tag: '自媒体模板',
      isDemo: true,
      createdAt: now - 3600_000 * 12,
      updatedAt: now - 3600_000 * 2,
      content: {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: '小红书 & 公众号高赞知识卡片指南' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: '做知识博主或技术公众号时，信息图是提升完读率和收藏率的最强武器。下面这张卡片已经切成了 3:4 小红书竖屏比例，你可以尝试在上方工具栏一键切换成「16:9 PPT」或「手绘风」查看实时变化：',
              },
            ],
          },
          makeBlock(doc2Visual),
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: '试试把下面这段数据变成图表（点击左侧 ⚡）' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: '内容创作者时间分配调研：选题调研占比 20%，正文撰写占比 35%，找图与排版美工占比 30%，多平台分发与互动占比 15%。',
              },
            ],
          },
        ],
      },
    },
    {
      id: 'doc-en-arch',
      title: 'InkSpark Studio Workflow & Architecture',
      tag: 'English Demo',
      isDemo: true,
      createdAt: now - 3600_000 * 24,
      updatedAt: now - 3600_000 * 4,
      content: {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: 'InkSpark Studio Workflow & Architecture' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'Hover any paragraph and click the ⚡ trigger on the left margin — or highlight text — to turn plain writing into editable SVG infographics and native PowerPoint slides.',
              },
            ],
          },
          makeBlock(doc3VisualFlow),
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: 'Local-First System Architecture' }],
          },
          makeBlock(doc3Visual),
        ],
      },
    },
  ];
}
