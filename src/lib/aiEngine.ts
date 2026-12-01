import type {
  AIProviderPreset,
  AISettings,
  VisualCategory,
  VisualItem,
  VisualStructuredData,
  VisualStyleMode,
} from '@/types';
import { CURATED_TEMPLATES, getTemplateById } from './templates';
import { resolveIconKey } from './icons';

export const AI_PROVIDER_PRESETS: AIProviderPreset[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    nameZh: 'DeepSeek（深度求索）',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    requiresKey: true,
    docUrl: 'https://platform.deepseek.com',
    badge: '性价比首选',
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow',
    nameZh: '硅基流动 SiliconFlow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'Qwen/Qwen2.5-72B-Instruct',
    models: [
      'Qwen/Qwen2.5-72B-Instruct',
      'deepseek-ai/DeepSeek-V3',
      'Qwen/Qwen3-32B',
    ],
    requiresKey: true,
    docUrl: 'https://cloud.siliconflow.cn',
    badge: '国内直连快',
  },
  {
    id: 'dashscope',
    name: 'Alibaba Qwen',
    nameZh: '阿里云百炼 · 通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    models: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
    requiresKey: true,
    docUrl: 'https://bailian.console.aliyun.com',
  },
  {
    id: 'moonshot',
    name: 'Moonshot Kimi',
    nameZh: '月之暗面 · Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
    defaultModel: 'moonshot-v1-8k',
    models: ['moonshot-v1-8k', 'kimi-k2-0711-preview'],
    requiresKey: true,
    docUrl: 'https://platform.moonshot.cn',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    nameZh: 'Google Gemini (OpenAI 兼容)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
    requiresKey: true,
    docUrl: 'https://aistudio.google.com',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    nameZh: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    requiresKey: true,
    docUrl: 'https://platform.openai.com',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    nameZh: 'OpenRouter 聚合',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemini-2.5-flash',
    models: [
      'google/gemini-2.5-flash',
      'anthropic/claude-sonnet-4',
      'deepseek/deepseek-chat-v3-0324',
    ],
    requiresKey: true,
    docUrl: 'https://openrouter.ai',
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    nameZh: 'Ollama 本地离线模型',
    baseUrl: 'http://localhost:11434/v1',
    defaultModel: 'qwen2.5:7b',
    models: ['qwen2.5:7b', 'deepseek-r1:8b', 'llama3.2:latest'],
    requiresKey: false,
    docUrl: 'https://ollama.com',
    badge: '100% 离线隐私',
  },
  {
    id: 'custom',
    name: 'Custom OpenAI-Compatible',
    nameZh: '自定义 OpenAI 兼容接口',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    models: [],
    requiresKey: true,
    docUrl: '',
  },
];

export function getProviderPreset(id: AISettings['providerId']): AIProviderPreset {
  return (
    AI_PROVIDER_PRESETS.find((p) => p.id === id) ?? AI_PROVIDER_PRESETS[0]
  );
}

export interface GeneratedVisualResult {
  templateId: string;
  structuredData: VisualStructuredData;
  usedAI: boolean;
}

const VALID_TEMPLATE_IDS = new Set(CURATED_TEMPLATES.map((t) => t.id));

function buildSystemPrompt(): string {
  const catalog = CURATED_TEMPLATES.map(
    (t) => `- ${t.id} [${t.category}]: ${t.descriptionEn}`,
  ).join('\n');

  return `You are an elite information designer for InkSpark (an open-source Napkin AI studio).
Your job is to transform any user text (Chinese or English) into a concise, visually crisp infographic JSON specification.

Rules:
1. Respond ONLY with a valid JSON object (no markdown fences, no commentary).
2. Keep the language identical to the user's source text (Chinese input -> crisp Chinese output; English input -> crisp English output).
3. STRICT length budget so text NEVER overflows SVG cards:
   - title: 4-12 Chinese chars (or 2-6 English words)
   - desc: 8-22 Chinese chars (or 4-12 English words), optional subtitle
   - item.label: 2-8 Chinese chars (or 1-4 English words)
   - item.desc: 6-22 Chinese chars (or 3-12 English words)
   - 3 to 5 items total (for binary compare: exactly 2 parent items each with 2-4 children; for SWOT: exactly 4 parent items each with 1-3 children; for chart: 3-5 items with numeric "value").
4. Pick the BEST templateId from this catalog:
${catalog}
5. For "icon", choose one simple keyword from: spark, rocket, target, chart, trend, brain, layers, shield, users, code, bulb, clock, check, doc, search, globe, database, palette, loop, star, coin, gear, message, compass.

JSON Schema:
{
  "templateId": "sequence-steps-badge-card",
  "category": "sequence" | "list" | "compare" | "hierarchy" | "cycle" | "chart",
  "title": "Main Title",
  "desc": "Short punchy subtitle",
  "items": [
    {
      "label": "Node Title",
      "desc": "Crisp explanation",
      "icon": "rocket",
      "value": 85,
      "children": [{ "label": "Child", "desc": "Detail" }]
    }
  ]
}`;
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Model response did not contain valid JSON.');
  }
  return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
}

function sanitizeGeneratedItems(rawItems: unknown): VisualItem[] {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
    .slice(0, 6)
    .map((item) => {
      const label = String(item.label ?? item.title ?? '').trim().slice(0, 24);
      const desc = item.desc ? String(item.desc).trim().slice(0, 52) : undefined;
      const value =
        typeof item.value === 'number' && Number.isFinite(item.value)
          ? item.value
          : typeof item.value === 'string' && !Number.isNaN(Number(item.value))
            ? Number(item.value)
            : undefined;
      const icon = resolveIconKey(
        typeof item.icon === 'string' ? item.icon : `${label} ${desc ?? ''}`,
      );
      const children = Array.isArray(item.children)
        ? sanitizeGeneratedItems(item.children)
        : undefined;
      return {
        label: label || '关键要点',
        ...(desc ? { desc } : {}),
        ...(value !== undefined ? { value } : {}),
        icon,
        ...(children && children.length > 0 ? { children } : {}),
      };
    });
}

/**
 * Real BYOK LLM call via OpenAI-compatible Chat Completions endpoint.
 */
async function generateWithLLM(
  sourceText: string,
  settings: AISettings,
  preferredCategory?: VisualCategory,
): Promise<GeneratedVisualResult> {
  const endpoint = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (settings.apiKey.trim()) {
    headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
  }

  const userPrompt = preferredCategory
    ? `Preferred visual category: "${preferredCategory}".\n\nSource text:\n${sourceText}`
    : `Source text:\n${sourceText}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: settings.model.trim() || 'deepseek-chat',
      temperature: 0.35,
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${errText.slice(0, 180) || res.statusText}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Empty response from AI provider.');
  }

  const parsed = extractJsonObject(content);
  const rawTemplate = String(parsed.templateId ?? '');
  const templateId = VALID_TEMPLATE_IDS.has(rawTemplate)
    ? rawTemplate
    : 'sequence-steps-badge-card';
  const templateDef = getTemplateById(templateId);

  const items = sanitizeGeneratedItems(parsed.items);
  if (items.length === 0) {
    throw new Error('AI returned no visual items.');
  }

  return {
    templateId,
    usedAI: true,
    structuredData: {
      category: templateDef.category,
      title: String(parsed.title ?? '核心图解').trim().slice(0, 28),
      desc: parsed.desc ? String(parsed.desc).trim().slice(0, 48) : undefined,
      items,
    },
  };
}

/**
 * Smart zero-API-key heuristic parser so users can try InkSpark immediately
 * on ANY Chinese or English text without configuring keys first.
 */
export function generateLocallyFromText(
  rawText: string,
  preferredCategory?: VisualCategory,
): GeneratedVisualResult {
  const text = rawText.trim();
  const isZh = /[\u4e00-\u9fa5]/.test(text);

  // Split into meaningful clauses or lines
  const rawLines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Detect leading intro before colon (skip if text starts directly with "Step 1:" / "1.")
  let introTitle = '';
  let bodyForItems = text;
  const firstColonIdx = text.search(/[：:]/);
  if (
    rawLines.length <= 2 &&
    firstColonIdx > 3 &&
    firstColonIdx < Math.min(48, text.length * 0.45) &&
    !/^(Step|Phase)\s*1\b/i.test(text)
  ) {
    const beforeColon = text.slice(0, firstColonIdx).trim();
    const afterColon = text.slice(firstColonIdx + 1).trim();
    if (afterColon.length > 10) {
      introTitle = beforeColon
        .replace(/^(一个|一种|一套)?(高效的|完整的|核心的)?/, '')
        .replace(/(由.{1,10}(构成|组成)|包含以下.{0,6}|有如下.{0,6}|主要分为.{0,6}|如下|调研)$/, '')
        .trim();
      bodyForItems = afterColon;
    }
  }

  // Extract a clean title from intro or leading phrase
  const firstLine = rawLines[0] ?? text;
  const cleanLeading = (introTitle || firstLine)
    .replace(/^[#*\-\d.、（）()\s]+/, '')
    .replace(/[：:。！？!?].*$/, '')
    .trim();
  const title =
    cleanLeading.length >= 2 && cleanLeading.length <= 16
      ? cleanLeading
      : isZh
        ? cleanLeading.slice(0, 11) || '核心逻辑图解'
        : cleanLeading.split(/\s+/).slice(0, 5).join(' ') || 'Key Takeaways';

  // Detect category automatically unless user explicitly chose one
  let category: VisualCategory = preferredCategory ?? 'list';
  let templateId = 'list-grid-badge-card';

  const hasSwot = /swot|优势.*劣势.*机会.*威胁/i.test(text);
  const hasCompare =
    /\bvs\.?\b|对比|相比|优缺点|优势.*劣势|传统.*现代|一边.*一边|versus|pros.*cons/i.test(
      text,
    );
  const hasNumbers =
    (text.match(/\d+(?:\.\d+)?\s*(%|％|万|亿|倍|x|天|小时|k|m)/gi) ?? []).length >= 2;
  const hasCycle = /闭环|循环|飞轮|持续迭代|PDCA|flywheel|cycle|loop/i.test(text);
  const hasSequence =
    /第一步|第二步|阶段|步骤|流程|路线|演进|首先.*其次|->|→|step\s*1|phase\s*1|\b202\d\b/i.test(
      text,
    );
  const hasHierarchy = /架构|体系|分层|组成|模块|树状|导图|architecture|layers|pillars/i.test(
    text,
  );

  if (!preferredCategory) {
    if (hasSwot) {
      category = 'compare';
      templateId = 'compare-swot';
    } else if (hasCompare) {
      category = 'compare';
      templateId = 'compare-binary-horizontal-badge-card-vs';
    } else if (hasNumbers) {
      category = 'chart';
      templateId = 'chart-pie-donut-compact-card';
    } else if (hasCycle) {
      category = 'cycle';
      templateId = 'sequence-circular-underline-text';
    } else if (hasSequence) {
      category = 'sequence';
      templateId = 'list-row-horizontal-icon-arrow';
    } else if (hasHierarchy) {
      category = 'hierarchy';
      templateId = 'hierarchy-mindmap-branch-gradient-capsule-item';
    } else {
      category = 'list';
      templateId = 'list-grid-candy-card-lite';
    }
  } else {
    const defaultByCat: Record<VisualCategory, string> = {
      sequence: 'list-row-horizontal-icon-arrow',
      list: 'list-grid-candy-card-lite',
      compare: 'compare-binary-horizontal-badge-card-vs',
      hierarchy: 'hierarchy-mindmap-branch-gradient-capsule-item',
      cycle: 'sequence-circular-underline-text',
      chart: 'chart-column-simple',
    };
    templateId = defaultByCat[preferredCategory];
  }

  // Extract segments cleanly from bodyForItems
  let segments: string[] = [];
  if (rawLines.length >= 3) {
    const startsWithHeading =
      rawLines[0].length < 28 && !/^[\d一二三四五\-•*]/.test(rawLines[0]);
    segments = startsWithHeading ? rawLines.slice(1) : rawLines;
  } else {
    segments = bodyForItems
      .split(/[。！？；;!\n→]+|(?:\.\s+)|(?:\s+-\s+)/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);
    if (segments.length < 3) {
      segments = bodyForItems
        .split(/[，,、]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 3);
    }
  }

  const parsedItems: VisualItem[] = segments.slice(0, 5).map((seg, idx) => {
    const stripped = seg
      .replace(/^[\d一二三四五六七八九十]+[.、：:)\s]+/, '')
      .replace(/^(Step|Phase)\s*\d+\s*[:.-]?\s*/i, '')
      .replace(/^[-•*⚡]+\s*/, '')
      .trim();

    const colonSplit = stripped.split(/[：:—–]{1,2}/);
    let label: string;
    let desc: string;

    if (colonSplit.length >= 2 && colonSplit[0].trim().length <= 16) {
      label = colonSplit[0].trim();
      desc = colonSplit.slice(1).join(' ').trim().slice(0, 32);
    } else if (isZh) {
      // Split Chinese clause cleanly at action verbs or percentage markers
      const pctMatch = stripped.match(/^(.{2,8}?)(?:占比|为|达|占)\s*(\d+(?:\.\d+)?[%％]?.*)$/);
      const verbSplit = stripped.match(
        /^(.{2,6}?)(发现|验证|量化|持续|实现|提升|打造|构建|通过|提供|支持|完成|驱动|助力|赋能|加速|优化)(.+)$/,
      );
      if (pctMatch) {
        label = pctMatch[1].trim();
        desc = stripped;
      } else if (verbSplit) {
        label = verbSplit[1].trim();
        desc = `${verbSplit[2]}${verbSplit[3]}`.trim().slice(0, 22);
      } else if (stripped.length > 7) {
        label = stripped.slice(0, 4);
        desc = stripped.slice(4).trim().slice(0, 22);
      } else {
        label = stripped;
        desc = '';
      }
    } else {
      const words = stripped.split(/\s+/);
      label = words.slice(0, 3).join(' ');
      desc = words.length > 3 ? words.slice(3, 12).join(' ') : '';
    }

    const numMatch = stripped.match(/(\d+(?:\.\d+)?)/);
    const numValue = numMatch ? Number(numMatch[1]) : undefined;

    return {
      label: label || (isZh ? `要点 ${idx + 1}` : `Point ${idx + 1}`),
      desc: desc && desc !== label ? desc : undefined,
      value: numValue && numValue > 0 ? numValue : undefined,
      icon: resolveIconKey(stripped),
    };
  });

  // Ensure at least 3 well-formed items for visual balance
  const fallbackItems: VisualItem[] = isZh
    ? [
        { label: '核心洞察', desc: text.slice(0, 28), icon: 'bulb' },
        { label: '关键动作', desc: '将零散信息转化为结构化表达', icon: 'rocket' },
        { label: '最终成果', desc: '一键导出高清可编辑矢量图', icon: 'check' },
      ]
    : [
        { label: 'Core Insight', desc: text.slice(0, 42), icon: 'bulb' },
        { label: 'Key Action', desc: 'Structure raw ideas visually', icon: 'rocket' },
        { label: 'Outcome', desc: 'Export editable SVG & HD PNG', icon: 'check' },
      ];

  let finalItems = parsedItems.length >= 2 ? parsedItems : fallbackItems;

  // Special structuring for binary compare
  if (category === 'compare' && templateId !== 'compare-swot') {
    const mid = Math.max(1, Math.ceil(finalItems.length / 2));
    const leftSide = finalItems.slice(0, mid);
    const rightSide = finalItems.slice(mid);
    const vsParts = text.split(/\bvs\.?\b|对比|相比/i);
    const leftLabel =
      vsParts.length >= 2
        ? vsParts[0].replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s]/g, '').trim().slice(-10) || (isZh ? '方案 A' : 'Option A')
        : isZh
          ? '传统方式'
          : 'Before';
    const rightLabel =
      vsParts.length >= 2
        ? vsParts[1].replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s]/g, '').trim().slice(0, 10) || (isZh ? '方案 B' : 'Option B')
        : isZh
          ? '升级方案'
          : 'After';

    finalItems = [
      {
        label: leftLabel,
        icon: 'clock',
        children: leftSide,
      },
      {
        label: rightLabel,
        icon: 'spark',
        children: rightSide.length > 0 ? rightSide : [fallbackItems[1]],
      },
    ];
  }

  return {
    templateId,
    usedAI: false,
    structuredData: {
      category,
      title,
      desc: isZh ? '双击画布文字即可就地微调 · 一键切换版式与配色' : 'Double-click any text to edit · Switch layouts in 1 click',
      items: finalItems,
    },
  };
}

export interface StreamProgressPayload {
  templateId: string;
  structuredData: VisualStructuredData;
  statusText: string;
}

export interface RefineVisualResult {
  templateId: string;
  structuredData: VisualStructuredData;
  styleMode?: VisualStyleMode;
  paletteId?: string;
  summary: string;
  usedAI: boolean;
}

/**
 * Extracts partial title, templateId, and complete item objects from a streaming JSON buffer
 * so the SVG canvas visibly draws nodes one-by-one as tokens stream in.
 */
function tryExtractPartialStreamingVisual(
  buffer: string,
): { templateId: string; structuredData: VisualStructuredData } | null {
  const tmplMatch = buffer.match(/"templateId"\s*:\s*"([^"]+)"/);
  const titleMatch = buffer.match(/"title"\s*:\s*"([^"]+)"/);
  const descMatch = buffer.match(/"desc"\s*:\s*"([^"]+)"/);
  const itemsStart = buffer.indexOf('"items"');
  if (!titleMatch && itemsStart === -1) return null;

  const rawTemplate = tmplMatch?.[1] ?? 'list-row-horizontal-icon-arrow';
  const templateId = VALID_TEMPLATE_IDS.has(rawTemplate)
    ? rawTemplate
    : 'list-row-horizontal-icon-arrow';
  const templateDef = getTemplateById(templateId);

  const items: VisualItem[] = [];
  if (itemsStart !== -1) {
    const arrStart = buffer.indexOf('[', itemsStart);
    if (arrStart !== -1) {
      let depth = 0;
      let objStart = -1;
      let inStr = false;
      let escaped = false;
      for (let i = arrStart + 1; i < buffer.length; i++) {
        const ch = buffer[i];
        if (escaped) {
          escaped = false;
          continue;
        }
        if (ch === '\\' && inStr) {
          escaped = true;
          continue;
        }
        if (ch === '"') {
          inStr = !inStr;
          continue;
        }
        if (inStr) continue;
        if (ch === '{') {
          if (depth === 0) objStart = i;
          depth++;
        } else if (ch === '}') {
          depth--;
          if (depth === 0 && objStart !== -1) {
            const snippet = buffer.slice(objStart, i + 1);
            try {
              const parsedItem = JSON.parse(snippet) as Record<string, unknown>;
              const clean = sanitizeGeneratedItems([parsedItem]);
              if (clean.length > 0) items.push(clean[0]);
            } catch {
              // ignore incomplete item
            }
            objStart = -1;
          }
        }
      }
    }
  }

  if (items.length === 0) return null;

  return {
    templateId,
    structuredData: {
      category: templateDef.category,
      title: (titleMatch?.[1] ?? '正在生成...').slice(0, 28),
      desc: descMatch?.[1]?.slice(0, 48),
      items,
    },
  };
}

/**
 * Progressive streaming generator:
 * - BYOK mode: streams real SSE chunks and renders nodes live as they arrive
 * - Zero-Key mode: parses immediately and animates node-by-node progressive growth
 */
export async function streamVisualFromText(
  sourceText: string,
  settings: AISettings,
  onProgress: (payload: StreamProgressPayload) => void,
  preferredCategory?: VisualCategory,
): Promise<GeneratedVisualResult> {
  const provider = getProviderPreset(settings.providerId);
  const canUseLLM =
    Boolean(settings.baseUrl.trim()) &&
    (!provider.requiresKey || Boolean(settings.apiKey.trim()));
  const isZh = /[\u4e00-\u9fa5]/.test(sourceText);

  if (canUseLLM) {
    const endpoint = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (settings.apiKey.trim()) {
      headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
    }

    const userPrompt = preferredCategory
      ? `Preferred visual category: "${preferredCategory}".\n\nSource text:\n${sourceText}`
      : `Source text:\n${sourceText}`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: settings.model.trim() || 'deepseek-chat',
          temperature: 0.35,
          stream: true,
          messages: [
            { role: 'system', content: buildSystemPrompt() },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(
          `API ${res.status}: ${errText.slice(0, 180) || res.statusText}`,
        );
      }

      const contentType = res.headers.get('content-type') ?? '';
      if (res.body && contentType.includes('text/event-stream')) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = '';
        let fullText = '';
        let lastEmittedCount = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
              const evt = JSON.parse(payload) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const delta = evt.choices?.[0]?.delta?.content ?? '';
              if (delta) {
                fullText += delta;
                const partial = tryExtractPartialStreamingVisual(fullText);
                if (
                  partial &&
                  partial.structuredData.items.length > lastEmittedCount
                ) {
                  lastEmittedCount = partial.structuredData.items.length;
                  onProgress({
                    templateId: partial.templateId,
                    structuredData: partial.structuredData,
                    statusText: isZh
                      ? `流式绘制中 · 已生成 ${lastEmittedCount} 个节点...`
                      : `Streaming canvas · ${lastEmittedCount} nodes rendered...`,
                  });
                }
              }
            } catch {
              // ignore non-json SSE comments
            }
          }
        }

        const parsed = extractJsonObject(fullText);
        const rawTemplate = String(parsed.templateId ?? '');
        const templateId = VALID_TEMPLATE_IDS.has(rawTemplate)
          ? rawTemplate
          : 'sequence-steps-badge-card';
        const templateDef = getTemplateById(templateId);
        const items = sanitizeGeneratedItems(parsed.items);
        if (items.length === 0) throw new Error('AI returned no visual items.');

        return {
          templateId,
          usedAI: true,
          structuredData: {
            category: templateDef.category,
            title: String(parsed.title ?? '核心图解').trim().slice(0, 28),
            desc: parsed.desc
              ? String(parsed.desc).trim().slice(0, 48)
              : undefined,
            items,
          },
        };
      }
    } catch {
      // Fall back cleanly to non-streaming LLM call
      return generateWithLLM(sourceText, settings, preferredCategory);
    }
    return generateWithLLM(sourceText, settings, preferredCategory);
  }

  // Zero-Key Smart Engine with progressive node-by-node streaming draw effect
  const fullResult = generateLocallyFromText(sourceText, preferredCategory);
  const total = fullResult.structuredData.items.length;

  for (let i = 1; i <= total; i++) {
    await new Promise((r) => setTimeout(r, i === 1 ? 140 : 170));
    onProgress({
      templateId: fullResult.templateId,
      structuredData: {
        ...fullResult.structuredData,
        items: fullResult.structuredData.items.slice(0, i),
      },
      statusText: isZh
        ? `正在流式绘制节点 (${i}/${total})...`
        : `Drawing node ${i} of ${total}...`,
    });
  }

  return fullResult;
}

/**
 * Multi-turn conversational refinement of an existing visual block.
 * Works with BYOK LLM or Zero-Key local instruction interpreter.
 */
export async function refineVisualWithInstruction(
  currentData: VisualStructuredData,
  currentTemplateId: string,
  instruction: string,
  settings: AISettings,
): Promise<RefineVisualResult> {
  const cleanInstruction = instruction.trim();
  const provider = getProviderPreset(settings.providerId);
  const canUseLLM =
    Boolean(settings.baseUrl.trim()) &&
    (!provider.requiresKey || Boolean(settings.apiKey.trim()));

  if (canUseLLM) {
    const endpoint = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (settings.apiKey.trim()) {
      headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
    }

    const refinePrompt = `You are refining an existing InkSpark SVG infographic according to the user's instruction.
Return ONLY a valid JSON object matching the schema below (no markdown fences):
{
  "templateId": "valid-template-id",
  "category": "sequence" | "list" | "compare" | "hierarchy" | "cycle" | "chart",
  "title": "Updated Title",
  "desc": "Updated Subtitle",
  "items": [{ "label": "...", "desc": "...", "icon": "...", "value": 80, "children": [...] }],
  "styleMode": "clean" | "hand-drawn" | "dark" (optional, only if requested),
  "paletteId": "mckinsey-indigo" | "editorial-morandi" | "napkin-warm" | "emerald-tech" | "sunset-coral" | "obsidian-slate" (optional, only if requested),
  "summary": "Short 1-sentence confirmation in the user's language"
}

Available template IDs:
${CURATED_TEMPLATES.map((t) => `${t.id} (${t.category})`).join(', ')}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.model.trim() || 'deepseek-chat',
        temperature: 0.3,
        messages: [
          { role: 'system', content: refinePrompt },
          {
            role: 'user',
            content: `Current templateId: ${currentTemplateId}\nCurrent data:\n${JSON.stringify(currentData, null, 2)}\n\nUser instruction: ${cleanInstruction}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(
        `API ${res.status}: ${errText.slice(0, 160) || res.statusText}`,
      );
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty AI refine response.');

    const parsed = extractJsonObject(content);
    const rawTemplate = String(parsed.templateId ?? currentTemplateId);
    const templateId = VALID_TEMPLATE_IDS.has(rawTemplate)
      ? rawTemplate
      : currentTemplateId;
    const templateDef = getTemplateById(templateId);
    const items = sanitizeGeneratedItems(parsed.items);

    const styleMode =
      parsed.styleMode === 'clean' ||
      parsed.styleMode === 'hand-drawn' ||
      parsed.styleMode === 'dark'
        ? (parsed.styleMode as VisualStyleMode)
        : undefined;

    return {
      templateId,
      usedAI: true,
      styleMode,
      paletteId:
        typeof parsed.paletteId === 'string' ? parsed.paletteId : undefined,
      summary: String(parsed.summary ?? '已完成 AI 微调'),
      structuredData: {
        category: templateDef.category,
        title: String(parsed.title ?? currentData.title).trim().slice(0, 28),
        desc: parsed.desc
          ? String(parsed.desc).trim().slice(0, 48)
          : currentData.desc,
        items: items.length > 0 ? items : currentData.items,
      },
    };
  }

  // Zero-Key Smart Local Refiner
  await new Promise((r) => setTimeout(r, 260));
  const isZh = /[\u4e00-\u9fa5]/.test(cleanInstruction || currentData.title);
  let nextTemplateId = currentTemplateId;
  let nextStyle: VisualStyleMode | undefined;
  let nextPalette: string | undefined;
  let nextData: VisualStructuredData = {
    ...currentData,
    items: currentData.items.map((it) => ({
      ...it,
      children: it.children ? it.children.map((c) => ({ ...c })) : undefined,
    })),
  };
  const actions: string[] = [];

  // 1. Template switches
  const templateRules: Array<[RegExp, string, string]> = [
    [/漏斗|funnel/i, 'sequence-funnel-simple', '转化漏斗图'],
    [/金字塔|pyramid/i, 'sequence-pyramid-simple', '层级金字塔'],
    [/思维导图|导图|mindmap/i, 'hierarchy-mindmap-branch-gradient-capsule-item', '胶囊思维导图'],
    [/架构树|树状|tree/i, 'hierarchy-tree-curved-line-badge-card', '曲线架构树'],
    [/swot/i, 'compare-swot', 'SWOT 分析'],
    [/四象限|象限|quadrant|2x2/i, 'compare-quadrant-quarter-simple-card', '四象限矩阵'],
    [/对比|vs|pk|compare/i, 'compare-binary-horizontal-badge-card-vs', '左右 VS 对比'],
    [/时间轴|timeline/i, 'sequence-timeline-rounded-rect-node', '圆角时间轴'],
    [/路线图|竖版|roadmap/i, 'sequence-roadmap-vertical-badge-card', '纵向路线图'],
    [/飞轮|闭环|循环|cycle|loop/i, 'sequence-circular-underline-text', '飞轮闭环图'],
    [/阶梯|stairs/i, 'sequence-ascending-steps', '阶梯跃升图'],
    [/卡片|网格|grid|bento/i, 'list-grid-candy-card-lite', '轻盈糖果卡'],
    [/柱状图|柱图|bar|column/i, 'chart-column-simple', '精简柱状图'],
    [/饼图|环形|占比|donut|pie/i, 'chart-pie-donut-compact-card', '环形占比图'],
  ];
  for (const [regex, tmplId, label] of templateRules) {
    if (regex.test(cleanInstruction)) {
      nextTemplateId = tmplId;
      nextData.category = getTemplateById(tmplId).category;
      actions.push(isZh ? `切换为「${label}」` : `Switched to ${tmplId}`);
      break;
    }
  }

  // 2. Style & Palette switches
  if (/手绘|草图|sketch|hand/i.test(cleanInstruction)) {
    nextStyle = 'hand-drawn';
    actions.push(isZh ? '切换为手绘风格' : 'Switched to Sketch style');
  } else if (/暗黑|深色|黑夜|dark/i.test(cleanInstruction)) {
    nextStyle = 'dark';
    actions.push(isZh ? '切换为暗黑风格' : 'Switched to Dark style');
  } else if (/现代|浅色|明亮|clean|light/i.test(cleanInstruction)) {
    nextStyle = 'clean';
    actions.push(isZh ? '切换为现代风格' : 'Switched to Clean style');
  }

  if (/莫兰迪|杂志|morandi/i.test(cleanInstruction)) nextPalette = 'editorial-morandi';
  else if (/小红书|珊瑚|粉|coral/i.test(cleanInstruction)) nextPalette = 'sunset-coral';
  else if (/翡翠|绿|emerald/i.test(cleanInstruction)) nextPalette = 'emerald-tech';
  else if (/商务|蓝|indigo/i.test(cleanInstruction)) nextPalette = 'mckinsey-indigo';
  else if (/暖纸|橙|warm/i.test(cleanInstruction)) nextPalette = 'napkin-warm';
  else if (/石墨|黑白|极简|slate/i.test(cleanInstruction)) nextPalette = 'obsidian-slate';

  // 3. Rename title
  const titleRename = cleanInstruction.match(/(?:标题改成|改标题为|标题改为|rename title to)\s*[「"']?([^」"'\n]+)[」"']?/i);
  if (titleRename?.[1]) {
    nextData.title = titleRename[1].trim().slice(0, 22);
    actions.push(isZh ? `更新标题为「${nextData.title}」` : `Renamed title`);
  }

  // 4. Add a new node
  const addMatch = cleanInstruction.match(
    /(?:加一个|增加一个|新增一个|添加一个|加一步|增加|新增|添加|add(?:\s+a)?(?:\s+new)?(?:\s+step|\s+node)?)\s*[：: ]*(.+)?/i,
  );
  if (addMatch && !/精简|删|改标题/i.test(cleanInstruction)) {
    const rawPayload = (addMatch[1] ?? '').trim();
    const cleanedPayload = rawPayload
      .replace(/^(第[一二三四五六七八九十\d]+[步项个]|step\s*\d+)\s*[：:.\- ]*/i, '')
      .trim();
    const parts = cleanedPayload.split(/[：:，,—–]/);
    const newLabel =
      parts[0]?.trim().slice(0, 12) ||
      (isZh ? `进阶要点 ${nextData.items.length + 1}` : `Step ${nextData.items.length + 1}`);
    const newDesc =
      parts.slice(1).join(' ').trim().slice(0, 28) ||
      (isZh ? '持续复盘数据并迭代优化闭环' : 'Measure impact and iterate continuously');

    if (nextData.items.length < 6) {
      nextData.items.push({
        label: newLabel,
        desc: newDesc,
        icon: resolveIconKey(`${newLabel} ${newDesc}`),
      });
      actions.push(isZh ? `新增节点「${newLabel}」` : `Added "${newLabel}"`);
    }
  }

  // 5. Remove last node
  if (/删掉最后|删除最后|去掉最后|减少一个|remove last|delete last/i.test(cleanInstruction)) {
    if (nextData.items.length > 2) {
      const removed = nextData.items.pop();
      actions.push(isZh ? `已移除「${removed?.label}」` : `Removed "${removed?.label}"`);
    }
  }

  // 6. Concise / Shorten copy
  if (/精简|简短|压缩|缩短|concise|shorten|shorter/i.test(cleanInstruction)) {
    nextData.title = nextData.title.slice(0, 12);
    nextData.desc = nextData.desc ? nextData.desc.slice(0, 16) : undefined;
    nextData.items = nextData.items.map((it) => ({
      ...it,
      label: it.label.slice(0, isZh ? 6 : 16),
      desc: it.desc ? it.desc.slice(0, isZh ? 12 : 32) : undefined,
      children: it.children?.map((c) => ({
        ...c,
        label: c.label.slice(0, isZh ? 6 : 16),
        desc: c.desc ? c.desc.slice(0, isZh ? 12 : 28) : undefined,
      })),
    }));
    actions.push(isZh ? '已精简全局文案' : 'Shortened all labels & descriptions');
  }

  // 7. Expand / Enrich
  if (/扩充|补全|丰富|5步|expand/i.test(cleanInstruction) && nextData.items.length < 5) {
    nextData.items.push({
      label: isZh ? '持续复盘' : 'Iterate & Scale',
      desc: isZh ? '沉淀可复用模板，放大长期复利' : 'Compound gains with reusable playbooks',
      icon: 'trend',
    });
    actions.push(isZh ? '已扩充补充关键环节' : 'Expanded with follow-up node');
  }

  if (actions.length === 0) {
    // Fallback: treat instruction as a fresh refinement note by appending or refreshing subtitle
    nextData.desc = cleanInstruction.slice(0, 26);
    actions.push(
      isZh
        ? '已应用指令（配置 BYOK API Key 可解锁深度自然语言改图）'
        : 'Applied locally (add a BYOK API key for deep LLM edits)',
    );
  }

  return {
    templateId: nextTemplateId,
    structuredData: nextData,
    styleMode: nextStyle,
    paletteId: nextPalette,
    summary: actions.join(' · '),
    usedAI: false,
  };
}

export async function generateVisualFromText(
  sourceText: string,
  settings: AISettings,
  preferredCategory?: VisualCategory,
): Promise<GeneratedVisualResult> {
  const provider = getProviderPreset(settings.providerId);
  const canUseLLM =
    Boolean(settings.baseUrl.trim()) &&
    (!provider.requiresKey || Boolean(settings.apiKey.trim()));

  if (canUseLLM) {
    return generateWithLLM(sourceText, settings, preferredCategory);
  }

  await new Promise((r) => setTimeout(r, 380));
  return generateLocallyFromText(sourceText, preferredCategory);
}

export async function testAIConnection(settings: AISettings): Promise<{
  ok: boolean;
  message: string;
}> {
  const provider = getProviderPreset(settings.providerId);
  if (provider.requiresKey && !settings.apiKey.trim()) {
    return { ok: false, message: '请先填写 API Key' };
  }
  const endpoint = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (settings.apiKey.trim()) {
    headers.Authorization = `Bearer ${settings.apiKey.trim()}`;
  }
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.model.trim() || provider.defaultModel,
        max_tokens: 16,
        messages: [{ role: 'user', content: 'Say OK' }],
      }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { ok: false, message: `HTTP ${res.status}: ${txt.slice(0, 120)}` };
    }
    return { ok: true, message: '连接成功，模型响应正常！' };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : '网络请求失败（请检查接口地址或跨域设置）',
    };
  }
}
