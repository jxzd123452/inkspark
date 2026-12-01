import { loadSVGResource, registerResourceLoader } from '@antv/infographic';

const svgIcon = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/**
 * Original minimalist geometric SVG icons (24x24 viewBox) bundled offline
 * with explicit SVG XML namespace so DOMParser creates valid <symbol> nodes
 * that render instantaneously and export crisply to PNG & SVG.
 */
const BUILTIN_ICONS: Record<string, string> = {
  spark: svgIcon(`<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>`),
  rocket: svgIcon(
    `<path d="M12 3c3 2.5 5 6 5 10l-5 3-5-3c0-4 2-7.5 5-10z"/><circle cx="12" cy="10" r="1.5"/><path d="M7 13l-2.5 2.5V19l3.5-1.5"/><path d="M17 13l2.5 2.5V19l-3.5-1.5"/><path d="M12 16v5"/>`,
  ),
  target: svgIcon(
    `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>`,
  ),
  chart: svgIcon(
    `<path d="M4 20h16"/><rect x="6" y="12" width="3" height="8" rx="1"/><rect x="11" y="8" width="3" height="12" rx="1"/><rect x="16" y="4" width="3" height="16" rx="1"/>`,
  ),
  trend: svgIcon(`<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>`),
  brain: svgIcon(
    `<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M8 9h2"/><path d="M14 9h2"/><path d="M8 15h2"/><path d="M14 15h2"/>`,
  ),
  layers: svgIcon(
    `<polygon points="12 3 21 8 12 13 3 8 12 3"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>`,
  ),
  shield: svgIcon(
    `<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>`,
  ),
  users: svgIcon(
    `<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.5-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.5.4 5 2 5 4.5"/>`,
  ),
  code: svgIcon(
    `<path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M14 5l-4 14"/>`,
  ),
  bulb: svgIcon(
    `<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.7 1 1.5 1 2.5h6c0-1 .2-1.8 1-2.5A6 6 0 0 0 12 3z"/>`,
  ),
  clock: svgIcon(`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>`),
  check: svgIcon(
    `<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>`,
  ),
  doc: svgIcon(
    `<path d="M6 3h8l4 4v14H6V3z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 16h4"/>`,
  ),
  search: svgIcon(`<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>`),
  globe: svgIcon(
    `<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18"/><path d="M12 3c-3 3-3 15 0 18"/>`,
  ),
  database: svgIcon(
    `<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>`,
  ),
  palette: svgIcon(
    `<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="13" cy="8.5" r="1.2" fill="currentColor"/><circle cx="16" cy="11.5" r="1.2" fill="currentColor"/><circle cx="10.5" cy="14.5" r="1.2" fill="currentColor"/>`,
  ),
  loop: svgIcon(
    `<path d="M4 12a8 8 0 0 1 13.5-5.8L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.5 5.8L4 16"/><path d="M4 20v-4h4"/>`,
  ),
  star: svgIcon(
    `<polygon points="12 3 14.8 8.8 21 9.7 16.5 14.1 17.6 20.3 12 17.3 6.4 20.3 7.5 14.1 3 9.7 9.2 8.8 12 3"/>`,
  ),
  coin: svgIcon(
    `<circle cx="12" cy="12" r="9"/><path d="M12 7v10"/><path d="M15 9.5c0-1.1-1.3-2-3-2s-3 .9-3 2 1.3 2 3 2 3 .9 3 2-1.3 2-3 2-3-.9-3-2"/>`,
  ),
  gear: svgIcon(
    `<circle cx="12" cy="12" r="3.5"/><path d="M12 3v3"/><path d="M12 18v3"/><path d="M3 12h3"/><path d="M18 12h3"/><path d="M5.6 5.6l2.1 2.1"/><path d="M16.3 16.3l2.1 2.1"/><path d="M18.4 5.6l-2.1 2.1"/><path d="M7.7 16.3l-2.1 2.1"/>`,
  ),
  message: svgIcon(
    `<path d="M4 5h16v11H8l-4 4V5z"/><path d="M8 10h8"/><path d="M8 13h5"/>`,
  ),
  compass: svgIcon(
    `<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>`,
  ),
};

const KEYWORD_ALIASES: Array<[RegExp, string]> = [
  [/rocket|launch|fast|speed|发布|上线|加速|起飞|爆发|原型/i, 'rocket'],
  [/spark|zap|flash|ai|smart|闪电|智能|灵感|生成/i, 'spark'],
  [/target|goal|focus|aim|目标|精准|聚焦|转化/i, 'target'],
  [/chart|bar|stat|metric|data|数据|指标|报表|分析|埋点/i, 'chart'],
  [/trend|growth|scale|up|增长|趋势|留存|复购/i, 'trend'],
  [/brain|think|model|llm|模型|思考|认知|大脑|AI/i, 'brain'],
  [/layer|stack|arch|system|架构|分层|组件|结构/i, 'layers'],
  [/shield|safe|secure|privacy|安全|隐私|离线|保护/i, 'shield'],
  [/user|team|people|collab|团队|用户|协作|社区|客户/i, 'users'],
  [/code|dev|api|sdk|git|代码|开发|技术|开源|编程/i, 'code'],
  [/bulb|idea|creative|light|创意|想法|洞察|亮点/i, 'bulb'],
  [/clock|time|schedule|phase|时间|周期|阶段|里程碑/i, 'clock'],
  [/check|done|verify|success|完成|验证|通过|成功|交付/i, 'check'],
  [/doc|file|note|text|write|文档|文章|笔记|写作|内容/i, 'doc'],
  [/search|find|research|explore|搜索|调研|检索|发现/i, 'search'],
  [/globe|world|global|web|海外|全球|出海|网络/i, 'globe'],
  [/db|database|storage|memory|存储|数据库|记忆|资产/i, 'database'],
  [/palette|design|style|theme|设计|配色|审美|风格|模板/i, 'palette'],
  [/loop|cycle|repeat|iterate|循环|闭环|迭代|飞轮/i, 'loop'],
  [/star|award|top|best|星|精品|核心|优势|亮点/i, 'star'],
  [/coin|cost|price|revenue|money|成本|收入|商业|变现|融资/i, 'coin'],
  [/gear|config|tool|engine|工具|引擎|配置|自动化/i, 'gear'],
  [/chat|message|feedback|talk|沟通|反馈|评论|传播/i, 'message'],
  [/compass|strategy|roadmap|guide|战略|路线|方向|指南/i, 'compass'],
];

export const AVAILABLE_ICON_KEYS = Object.keys(BUILTIN_ICONS);

export interface IconCatalogEntry {
  key: string;
  nameZh: string;
  nameEn: string;
  svg: string;
}

const ICON_LABELS: Record<string, { zh: string; en: string }> = {
  spark: { zh: '闪电灵感', en: 'Spark' },
  rocket: { zh: '火箭上线', en: 'Rocket' },
  target: { zh: '精准目标', en: 'Target' },
  chart: { zh: '柱状数据', en: 'Chart' },
  trend: { zh: '增长趋势', en: 'Trend' },
  brain: { zh: 'AI 大脑', en: 'Brain' },
  layers: { zh: '系统分层', en: 'Layers' },
  shield: { zh: '安全隐私', en: 'Shield' },
  users: { zh: '团队用户', en: 'Users' },
  code: { zh: '代码开发', en: 'Code' },
  bulb: { zh: '创意洞察', en: 'Idea' },
  clock: { zh: '时间周期', en: 'Clock' },
  check: { zh: '验证完成', en: 'Check' },
  doc: { zh: '文档笔记', en: 'Document' },
  search: { zh: '检索调研', en: 'Search' },
  globe: { zh: '全球出海', en: 'Globe' },
  database: { zh: '数据存储', en: 'Database' },
  palette: { zh: '视觉设计', en: 'Palette' },
  loop: { zh: '循环飞轮', en: 'Loop' },
  star: { zh: '核心亮点', en: 'Star' },
  coin: { zh: '商业价值', en: 'Revenue' },
  gear: { zh: '工具引擎', en: 'Gear' },
  message: { zh: '沟通反馈', en: 'Message' },
  compass: { zh: '战略路线', en: 'Compass' },
};

export const ICON_CATALOG: IconCatalogEntry[] = AVAILABLE_ICON_KEYS.map(
  (key) => ({
    key,
    nameZh: ICON_LABELS[key]?.zh ?? key,
    nameEn: ICON_LABELS[key]?.en ?? key,
    svg: BUILTIN_ICONS[key],
  }),
);

export function getIconSvg(key?: string): string {
  const resolved = resolveIconKey(key);
  return BUILTIN_ICONS[resolved] ?? BUILTIN_ICONS.spark;
}

export function resolveIconKey(hint?: string): string {
  if (!hint) return 'spark';
  const cleaned = hint.trim().toLowerCase().replace(/^(mdi|lucide|icon)[/:_-]/, '');
  if (BUILTIN_ICONS[cleaned]) return cleaned;
  for (const [pattern, key] of KEYWORD_ALIASES) {
    if (pattern.test(hint)) return key;
  }
  return 'spark';
}

let isRegistered = false;

export function initInfographicResourceLoader(): void {
  if (isRegistered) return;
  isRegistered = true;

  registerResourceLoader(async (config) => {
    const raw = typeof config.data === 'string' ? config.data : '';
    const key = resolveIconKey(raw);
    const svg = BUILTIN_ICONS[key] ?? BUILTIN_ICONS.spark;
    return loadSVGResource(svg);
  });
}
