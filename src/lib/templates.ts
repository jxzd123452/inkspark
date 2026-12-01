import type { TemplateDefinition, VisualCategory } from '@/types';

export const CURATED_TEMPLATES: TemplateDefinition[] = [
  // Sequence / Steps / Timeline
  {
    id: 'sequence-steps-badge-card',
    nameZh: '徽章步骤卡',
    nameEn: 'Badge Steps',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '清晰的横向步骤推进卡，适合流程与方法论',
    descriptionEn: 'Clean horizontal step cards for workflows',
    supportsIcons: true,
    recommendedCount: [3, 5],
  },
  {
    id: 'list-row-horizontal-icon-arrow',
    nameZh: '箭头递进流',
    nameEn: 'Icon Arrow Flow',
    category: 'sequence',
    dataKey: 'lists',
    descriptionZh: '带图标的箭头连接流，商业汇报最常用',
    descriptionEn: 'Horizontal icon arrows for business flows',
    supportsIcons: true,
    recommendedCount: [3, 5],
  },
  {
    id: 'sequence-roadmap-vertical-badge-card',
    nameZh: '纵向路线图',
    nameEn: 'Vertical Roadmap',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '竖向里程碑路线图，极适合小红书与长文',
    descriptionEn: 'Vertical roadmap ideal for long-form & mobile',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'sequence-timeline-rounded-rect-node',
    nameZh: '圆角时间轴',
    nameEn: 'Timeline Nodes',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '阶段演进时间线，适合发展史与排期',
    descriptionEn: 'Chronological timeline for milestones',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'sequence-snake-steps-compact-card',
    nameZh: '蛇形折返流',
    nameEn: 'Snake Steps',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '多步骤折返排布，容纳 5-6 步依然紧凑',
    descriptionEn: 'S-curve snake layout for 4-6 multi-step flows',
    supportsIcons: true,
    recommendedCount: [4, 6],
  },
  {
    id: 'sequence-ascending-steps',
    nameZh: '阶梯跃升图',
    nameEn: 'Ascending Stairs',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '逐级攀升的成长阶梯，适合能力模型与进阶',
    descriptionEn: 'Step-up progression for growth & maturity',
    supportsIcons: false,
    recommendedCount: [3, 5],
  },
  {
    id: 'sequence-funnel-simple',
    nameZh: '转化漏斗图',
    nameEn: 'Conversion Funnel',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '逐层筛选与转化模型，适合增长与销售分析',
    descriptionEn: 'Classic funnel for conversion and filtering',
    supportsIcons: false,
    recommendedCount: [3, 5],
  },
  {
    id: 'sequence-pyramid-simple',
    nameZh: '层级金字塔',
    nameEn: 'Pyramid Layers',
    category: 'sequence',
    dataKey: 'sequences',
    descriptionZh: '由底座到顶层的结构金字塔，适合战略分层',
    descriptionEn: 'Layered pyramid for strategic hierarchies',
    supportsIcons: false,
    recommendedCount: [3, 5],
  },

  // List / Grid / Bento / Feature Cards
  {
    id: 'list-grid-badge-card',
    nameZh: '网格徽章卡',
    nameEn: 'Grid Badge Cards',
    category: 'list',
    dataKey: 'lists',
    descriptionZh: '规整的 Bento 网格要点卡，百搭核心卖点',
    descriptionEn: 'Structured bento grid for key takeaways',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'list-grid-candy-card-lite',
    nameZh: '轻盈糖果卡',
    nameEn: 'Candy Cards',
    category: 'list',
    dataKey: 'lists',
    descriptionZh: '柔和多彩卡片矩阵，小红书/公众号高颜值首选',
    descriptionEn: 'Soft modern card grid for editorial content',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'list-grid-ribbon-card',
    nameZh: '丝带标签卡',
    nameEn: 'Ribbon Cards',
    category: 'list',
    dataKey: 'lists',
    descriptionZh: '带彩色顶部丝带的高质感信息卡片',
    descriptionEn: 'Accent ribbon cards for crisp summaries',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'list-pyramid-badge-card',
    nameZh: '金字塔卡片',
    nameEn: 'Pyramid Cards',
    category: 'list',
    dataKey: 'lists',
    descriptionZh: '金字塔式排列的结构化要点清单',
    descriptionEn: 'Pyramid-arranged structured feature cards',
    supportsIcons: true,
    recommendedCount: [3, 5],
  },
  {
    id: 'list-column-vertical-icon-arrow',
    nameZh: '竖版图标列',
    nameEn: 'Vertical Icon Stack',
    category: 'list',
    dataKey: 'lists',
    descriptionZh: '纵向要点清单，手机端阅读体验极佳',
    descriptionEn: 'Vertical icon list great for mobile reading',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'list-zigzag-down-compact-card',
    nameZh: '交错锯齿列',
    nameEn: 'Zigzag Cards',
    category: 'list',
    dataKey: 'lists',
    descriptionZh: '左右交错的视觉韵律卡片，打破沉闷排版',
    descriptionEn: 'Alternating zigzag layout for dynamic rhythm',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },

  // Cycle / Closed Loop
  {
    id: 'sequence-circular-underline-text',
    nameZh: '飞轮闭环图',
    nameEn: 'Flywheel Cycle',
    category: 'cycle',
    dataKey: 'sequences',
    descriptionZh: '环形迭代与增长飞轮，适合 PDCA 与闭环逻辑',
    descriptionEn: 'Circular flywheel for continuous loops & PDCA',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'sequence-circle-arrows-indexed-card',
    nameZh: '编号循环圈',
    nameEn: 'Numbered Cycle',
    category: 'cycle',
    dataKey: 'sequences',
    descriptionZh: '带编号卡片的环形流转，结构感极强',
    descriptionEn: 'Indexed cards arranged in a clean arrow ring',
    supportsIcons: false,
    recommendedCount: [3, 6],
  },
  {
    id: 'relation-circle-icon-badge',
    nameZh: '环形关系圈',
    nameEn: 'Radial Ecosystem',
    category: 'cycle',
    dataKey: 'lists',
    descriptionZh: '围绕核心协同运转的多维要素图',
    descriptionEn: 'Radial icon badges showing ecosystem elements',
    supportsIcons: true,
    recommendedCount: [4, 6],
  },

  // Compare / Pros-Cons / Quadrant / SWOT
  {
    id: 'compare-binary-horizontal-badge-card-vs',
    nameZh: '左右 VS 对比',
    nameEn: 'Head-to-Head VS',
    category: 'compare',
    dataKey: 'compares',
    descriptionZh: '经典双栏 PK 对比，直观呈现方案差异',
    descriptionEn: 'Side-by-side VS comparison for two options',
    supportsIcons: true,
    recommendedCount: [2, 2],
  },
  {
    id: 'compare-binary-horizontal-compact-card-fold',
    nameZh: '优劣折页对比',
    nameEn: 'Pros & Cons Fold',
    category: 'compare',
    dataKey: 'compares',
    descriptionZh: '利弊权衡与前后对比，适合决策复盘',
    descriptionEn: 'Folded pros/cons layout for decision reviews',
    supportsIcons: true,
    recommendedCount: [2, 2],
  },
  {
    id: 'compare-hierarchy-left-right-circle-node-pill-badge',
    nameZh: '双核结构对比',
    nameEn: 'Dual Core Compare',
    category: 'compare',
    dataKey: 'compares',
    descriptionZh: '两个核心概念展开子要点的对称对比图',
    descriptionEn: 'Symmetric dual-core breakdown comparison',
    supportsIcons: true,
    recommendedCount: [2, 2],
  },
  {
    id: 'compare-quadrant-quarter-simple-card',
    nameZh: '四象限矩阵',
    nameEn: 'Four Quadrants',
    category: 'compare',
    dataKey: 'lists',
    descriptionZh: '四象限决策与分类矩阵，咨询顾问最爱',
    descriptionEn: '2x2 matrix for prioritization and positioning',
    supportsIcons: true,
    recommendedCount: [4, 4],
  },
  {
    id: 'compare-swot',
    nameZh: 'SWOT 四维分析',
    nameEn: 'SWOT Analysis',
    category: 'compare',
    dataKey: 'compares',
    descriptionZh: '标准四列优势/劣势/机会/威胁战略分析图',
    descriptionEn: '4-column strategic SWOT analysis framework',
    supportsIcons: false,
    recommendedCount: [4, 4],
  },

  // Hierarchy / Mindmap / Architecture Tree
  {
    id: 'hierarchy-mindmap-branch-gradient-capsule-item',
    nameZh: '胶囊思维导图',
    nameEn: 'Capsule Mindmap',
    category: 'hierarchy',
    dataKey: 'root',
    descriptionZh: '彩色渐变分支的现代思维导图，梳理复杂知识',
    descriptionEn: 'Gradient branch mindmap for structured ideas',
    supportsIcons: false,
    recommendedCount: [3, 6],
  },
  {
    id: 'hierarchy-tree-curved-line-badge-card',
    nameZh: '曲线架构树',
    nameEn: 'Architecture Tree',
    category: 'hierarchy',
    dataKey: 'root',
    descriptionZh: '自上而下的系统架构与组织拆分树',
    descriptionEn: 'Top-down curved tree for architecture & orgs',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },
  {
    id: 'hierarchy-tree-lr-curved-line-compact-card',
    nameZh: '横向拆解树',
    nameEn: 'Left-Right Tree',
    category: 'hierarchy',
    dataKey: 'root',
    descriptionZh: '从左向右逐级展开的逻辑拆解树',
    descriptionEn: 'Left-to-right breakdown tree for topics',
    supportsIcons: true,
    recommendedCount: [3, 6],
  },

  // Chart / Data Visuals
  {
    id: 'chart-column-simple',
    nameZh: '精简柱状图',
    nameEn: 'Column Metrics',
    category: 'chart',
    dataKey: 'values',
    descriptionZh: '适合呈现带数值指标的横向对比',
    descriptionEn: 'Clean column chart for numeric metrics',
    supportsIcons: false,
    recommendedCount: [3, 6],
  },
  {
    id: 'chart-pie-donut-compact-card',
    nameZh: '环形占比图',
    nameEn: 'Donut Breakdown',
    category: 'chart',
    dataKey: 'values',
    descriptionZh: '带说明卡片的环形占比，清晰展示比例构成',
    descriptionEn: 'Donut chart with annotated breakdown cards',
    supportsIcons: false,
    recommendedCount: [3, 6],
  },
  {
    id: 'chart-bar-plain-text',
    nameZh: '横向条形排行',
    nameEn: 'Ranked Bars',
    category: 'chart',
    dataKey: 'values',
    descriptionZh: '清晰直观的横向数据排序条形图',
    descriptionEn: 'Horizontal bar chart for rankings',
    supportsIcons: false,
    recommendedCount: [3, 6],
  },
];

export const CATEGORY_LABELS: Record<
  VisualCategory,
  { zh: string; en: string }
> = {
  sequence: { zh: '流程与时间', en: 'Flow & Steps' },
  list: { zh: '要点与卡片', en: 'Cards & Grid' },
  cycle: { zh: '循环与飞轮', en: 'Cycle & Loop' },
  compare: { zh: '对比与矩阵', en: 'Compare & 2x2' },
  hierarchy: { zh: '导图与架构', en: 'Tree & Mindmap' },
  chart: { zh: '数据与占比', en: 'Charts & Stats' },
};

export function getTemplateById(id: string): TemplateDefinition {
  return (
    CURATED_TEMPLATES.find((t) => t.id === id) ?? CURATED_TEMPLATES[0]
  );
}

/**
 * Returns compatible templates that can switch instantly with the same structured data
 */
export function getCompatibleTemplates(
  category: VisualCategory,
): TemplateDefinition[] {
  if (category === 'sequence' || category === 'list' || category === 'cycle') {
    const primary = CURATED_TEMPLATES.filter((t) => t.category === category);
    const secondary = CURATED_TEMPLATES.filter(
      (t) =>
        t.category !== category &&
        (t.category === 'sequence' ||
          t.category === 'list' ||
          t.category === 'cycle'),
    ).slice(0, 4);
    return [...primary, ...secondary];
  }
  return CURATED_TEMPLATES.filter((t) => t.category === category);
}
