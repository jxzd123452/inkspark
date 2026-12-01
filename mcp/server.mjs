#!/usr/bin/env node
/**
 * InkSpark MCP Server (stdio)
 * Allows Claude Code, Cursor, Windsurf, and Antigravity to generate
 * studio-grade standalone SVG infographics & AntV DSL directly from any codebase or doc.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { renderToString } from '@antv/infographic/ssr';

const PALETTES = {
  'mckinsey-indigo': {
    colorPrimary: '#4F46E5',
    colorBg: '#FFFFFF',
    darkBg: '#111827',
    palette: ['#4F46E5', '#2563EB', '#0EA5E9', '#6366F1', '#8B5CF6', '#14B8A6'],
  },
  'editorial-morandi': {
    colorPrimary: '#D97757',
    colorBg: '#FDFBF7',
    darkBg: '#1C1917',
    palette: ['#D97757', '#6B8E78', '#5B7C99', '#C89B54', '#9A6B7C', '#7D8A6B'],
  },
  'napkin-warm': {
    colorPrimary: '#EA580C',
    colorBg: '#FFFDF7',
    darkBg: '#18181B',
    palette: ['#F97316', '#EAB308', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'],
  },
  'emerald-tech': {
    colorPrimary: '#059669',
    colorBg: '#FFFFFF',
    darkBg: '#0B1320',
    palette: ['#059669', '#0D9488', '#0284C7', '#10B981', '#06B6D4', '#34D399'],
  },
  'sunset-coral': {
    colorPrimary: '#E11D48',
    colorBg: '#FFFBFB',
    darkBg: '#1A1320',
    palette: ['#F43F5E', '#FB7185', '#F97316', '#A855F7', '#EC4899', '#F59E0B'],
  },
  'obsidian-slate': {
    colorPrimary: '#18181B',
    colorBg: '#FFFFFF',
    darkBg: '#09090B',
    palette: ['#18181B', '#3F3F46', '#52525B', '#4F46E5', '#71717A', '#27272A'],
  },
};

const TEMPLATES = [
  { id: 'list-row-horizontal-icon-arrow', category: 'sequence', desc: 'Horizontal icon arrow flow (3-5 steps)' },
  { id: 'sequence-steps-badge-card', category: 'sequence', desc: 'Badge step cards (3-5 steps)' },
  { id: 'sequence-roadmap-vertical-badge-card', category: 'sequence', desc: 'Vertical roadmap (3-6 milestones)' },
  { id: 'sequence-timeline-rounded-rect-node', category: 'sequence', desc: 'Chronological timeline (3-6 stages)' },
  { id: 'sequence-snake-steps-compact-card', category: 'sequence', desc: 'S-curve snake steps (4-6 steps)' },
  { id: 'sequence-ascending-steps', category: 'sequence', desc: 'Ascending growth stairs (3-5 levels)' },
  { id: 'sequence-funnel-simple', category: 'sequence', desc: 'Conversion funnel (3-5 stages)' },
  { id: 'sequence-pyramid-simple', category: 'sequence', desc: 'Layered strategy pyramid (3-5 layers)' },
  { id: 'list-grid-badge-card', category: 'list', desc: 'Structured bento badge grid (3-6 items)' },
  { id: 'list-grid-candy-card-lite', category: 'list', desc: 'Soft modern editorial cards (3-6 items)' },
  { id: 'list-grid-ribbon-card', category: 'list', desc: 'Accent ribbon summary cards (3-6 items)' },
  { id: 'list-column-vertical-icon-arrow', category: 'list', desc: 'Vertical stack ideal for mobile (3-6 items)' },
  { id: 'sequence-circular-underline-text', category: 'cycle', desc: 'Circular flywheel loop (3-6 phases)' },
  { id: 'sequence-circle-arrows-indexed-card', category: 'cycle', desc: 'Numbered arrow ring (3-6 phases)' },
  { id: 'compare-binary-horizontal-badge-card-vs', category: 'compare', desc: 'Side-by-side VS comparison (2 parents with children)' },
  { id: 'compare-binary-horizontal-compact-card-fold', category: 'compare', desc: 'Pros & Cons fold comparison (2 parents with children)' },
  { id: 'compare-quadrant-quarter-simple-card', category: 'compare', desc: '2x2 four-quadrant matrix (4 items)' },
  { id: 'compare-swot', category: 'compare', desc: '4-column SWOT analysis (4 groups with children)' },
  { id: 'hierarchy-mindmap-branch-gradient-capsule-item', category: 'hierarchy', desc: 'Gradient branch mindmap (tree with children)' },
  { id: 'hierarchy-tree-curved-line-badge-card', category: 'hierarchy', desc: 'Top-down curved architecture tree' },
  { id: 'hierarchy-tree-lr-curved-line-compact-card', category: 'hierarchy', desc: 'Left-to-right breakdown tree' },
  { id: 'chart-column-simple', category: 'chart', desc: 'Column bar chart (items with numeric value)' },
  { id: 'chart-pie-donut-compact-card', category: 'chart', desc: 'Donut breakdown chart (items with numeric value)' },
  { id: 'chart-bar-plain-text', category: 'chart', desc: 'Horizontal ranked bars (items with numeric value)' },
];

function buildDataPayload(templateId, title, desc, items) {
  if (templateId.startsWith('hierarchy-')) {
    const root =
      items.length === 1 && Array.isArray(items[0].children)
        ? items[0]
        : { label: title, children: items };
    return { title, desc, root, items: [root] };
  }
  if (templateId.startsWith('compare-') && !templateId.startsWith('compare-quadrant-')) {
    return { title, desc, compares: items, items };
  }
  if (templateId.startsWith('chart-')) {
    return { title, desc, values: items, items };
  }
  if (templateId.startsWith('sequence-')) {
    return { title, desc, sequences: items, items };
  }
  return { title, desc, lists: items, items };
}

function serializeItems(items, indent = 4) {
  const pad = ' '.repeat(indent);
  const inner = ' '.repeat(indent + 2);
  const lines = [];
  for (const item of items) {
    lines.push(`${pad}- label ${String(item.label ?? '').replace(/\r?\n/g, ' ')}`);
    if (item.desc) lines.push(`${inner}desc ${String(item.desc).replace(/\r?\n/g, ' ')}`);
    if (typeof item.value === 'number') lines.push(`${inner}value ${item.value}`);
    if (Array.isArray(item.children) && item.children.length > 0) {
      lines.push(`${inner}children`);
      lines.push(...serializeItems(item.children, indent + 4));
    }
  }
  return lines;
}

function buildDsl(templateId, title, desc, items) {
  const lines = [`infographic ${templateId}`, 'data'];
  if (title) lines.push(`  title ${title}`);
  if (desc) lines.push(`  desc ${desc}`);
  if (templateId.startsWith('hierarchy-')) {
    lines.push('  root');
    lines.push(`    label ${title}`);
    lines.push('    children');
    lines.push(...serializeItems(items, 6));
  } else if (templateId.startsWith('compare-') && !templateId.startsWith('compare-quadrant-')) {
    lines.push('  compares');
    lines.push(...serializeItems(items, 4));
  } else if (templateId.startsWith('chart-')) {
    lines.push('  values');
    lines.push(...serializeItems(items, 4));
  } else if (templateId.startsWith('sequence-')) {
    lines.push('  sequences');
    lines.push(...serializeItems(items, 4));
  } else {
    lines.push('  lists');
    lines.push(...serializeItems(items, 4));
  }
  return lines.join('\n');
}

const server = new Server(
  { name: 'inkspark-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'list_infographic_templates',
      description:
        'List all curated InkSpark infographic templates, color palettes, and visual style modes.',
      inputSchema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['sequence', 'list', 'cycle', 'compare', 'hierarchy', 'chart'],
            description: 'Optional category filter',
          },
        },
      },
    },
    {
      name: 'render_infographic_svg',
      description:
        'Render a studio-grade standalone SVG infographic directly in Node (zero browser needed) and optionally save it to disk for embedding in README.md or documentation.',
      inputSchema: {
        type: 'object',
        required: ['title', 'items'],
        properties: {
          title: { type: 'string', description: 'Concise infographic headline (4-14 chars)' },
          desc: { type: 'string', description: 'Optional concise subtitle' },
          templateId: {
            type: 'string',
            description: 'Template ID from list_infographic_templates (default: list-row-horizontal-icon-arrow)',
          },
          styleMode: {
            type: 'string',
            enum: ['clean', 'hand-drawn', 'dark'],
            description: 'Visual style preset (default: clean)',
          },
          paletteId: {
            type: 'string',
            enum: Object.keys(PALETTES),
            description: 'Color palette preset (default: mckinsey-indigo)',
          },
          items: {
            type: 'array',
            description: 'Structured visual items (3-6 items; nested children supported for compare/hierarchy)',
            items: {
              type: 'object',
              required: ['label'],
              properties: {
                label: { type: 'string' },
                desc: { type: 'string' },
                value: { type: 'number' },
                children: { type: 'array', items: { type: 'object' } },
              },
            },
          },
          outputPath: {
            type: 'string',
            description: 'Optional absolute or relative .svg path to write the rendered SVG file to disk',
          },
        },
      },
    },
    {
      name: 'generate_infographic_dsl',
      description:
        'Generate clean AntV Infographic DSL syntax ready to paste into InkSpark Studio or Markdown.',
      inputSchema: {
        type: 'object',
        required: ['title', 'items'],
        properties: {
          title: { type: 'string' },
          desc: { type: 'string' },
          templateId: { type: 'string' },
          items: { type: 'array', items: { type: 'object' } },
        },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  if (name === 'list_infographic_templates') {
    const cat = typeof args.category === 'string' ? args.category : null;
    const filtered = cat ? TEMPLATES.filter((t) => t.category === cat) : TEMPLATES;
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              templates: filtered,
              palettes: Object.keys(PALETTES),
              styleModes: ['clean', 'hand-drawn', 'dark'],
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  if (name === 'generate_infographic_dsl') {
    const templateId = String(args.templateId || 'list-row-horizontal-icon-arrow');
    const title = String(args.title || 'Infographic');
    const desc = args.desc ? String(args.desc) : '';
    const items = Array.isArray(args.items) ? args.items : [];
    const dsl = buildDsl(templateId, title, desc, items);
    return {
      content: [{ type: 'text', text: dsl }],
    };
  }

  if (name === 'render_infographic_svg') {
    const templateId = String(args.templateId || 'list-row-horizontal-icon-arrow');
    const title = String(args.title || 'Infographic');
    const desc = args.desc ? String(args.desc) : '';
    const items = Array.isArray(args.items) ? args.items : [];
    const styleMode = String(args.styleMode || 'clean');
    const paletteId = String(args.paletteId || 'mckinsey-indigo');
    const pal = PALETTES[paletteId] ?? PALETTES['mckinsey-indigo'];
    const isDark = styleMode === 'dark';
    const isHand = styleMode === 'hand-drawn';

    const data = buildDataPayload(templateId, title, desc, items);
    const svg = await renderToString({
      template: templateId,
      data,
      padding: [24, 28, 24, 28],
      theme: isDark ? 'dark' : isHand ? 'hand-drawn' : 'light',
      themeConfig: {
        colorPrimary: pal.colorPrimary,
        colorBg: isDark ? pal.darkBg : pal.colorBg,
        palette: pal.palette,
        ...(isHand ? { stylize: { type: 'rough', roughness: 1.15 } } : {}),
      },
    });

    const dsl = buildDsl(templateId, title, desc, items);

    if (typeof args.outputPath === 'string' && args.outputPath.trim()) {
      const resolvedPath = path.resolve(args.outputPath.trim());
      await fs.mkdir(path.dirname(resolvedPath), { recursive: true });
      await fs.writeFile(resolvedPath, svg, 'utf8');
      return {
        content: [
          {
            type: 'text',
            text: `Rendered standalone SVG (${svg.length} bytes) to: ${resolvedPath}\n\nMarkdown embed:\n![${title}](${args.outputPath.trim()})\n\nDSL:\n\`\`\`infographic\n${dsl}\n\`\`\``,
          },
        ],
      };
    }

    return {
      content: [{ type: 'text', text: svg }],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);
