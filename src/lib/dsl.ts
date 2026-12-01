import type { Data } from '@antv/infographic';
import type { VisualItem, VisualStructuredData } from '@/types';
import { getTemplateById } from './templates';
import { resolveIconKey } from './icons';

function sanitizeDslValue(val: string): string {
  return val.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeBinaryCompare(items: VisualItem[], title: string): VisualItem[] {
  if (
    items.length === 2 &&
    items.every((it) => Array.isArray(it.children) && it.children.length > 0)
  ) {
    return items.map((side) => ({
      label: side.label,
      desc: side.desc,
      icon: resolveIconKey(side.icon || side.label),
      children: (side.children ?? []).slice(0, 4).map((c) => ({
        label: c.label,
        desc: c.desc,
        icon: resolveIconKey(c.icon || c.label),
      })),
    }));
  }

  const flat = items.flatMap((it) =>
    it.children && it.children.length > 0 ? it.children : [it],
  );
  const mid = Math.max(1, Math.ceil(flat.length / 2));
  const left = flat.slice(0, mid);
  const right = flat.slice(mid);

  return [
    {
      label: items[0]?.children ? items[0].label : `${title} · A`,
      icon: 'star',
      children: (left.length ? left : [{ label: '核心优势', desc: '关键特征说明' }]).map(
        (c) => ({
          label: c.label,
          desc: c.desc,
          icon: resolveIconKey(c.icon || c.label),
        }),
      ),
    },
    {
      label: items[1]?.children ? items[1].label : `${title} · B`,
      icon: 'target',
      children: (right.length ? right : [{ label: '对比维度', desc: '差异特征说明' }]).map(
        (c) => ({
          label: c.label,
          desc: c.desc,
          icon: resolveIconKey(c.icon || c.label),
        }),
      ),
    },
  ];
}

function normalizeSwotCompare(items: VisualItem[]): VisualItem[] {
  const defaultLetters = [
    { label: 'S · 优势', fallback: '核心优势' },
    { label: 'W · 劣势', fallback: '待改进项' },
    { label: 'O · 机会', fallback: '市场机会' },
    { label: 'T · 威胁', fallback: '潜在挑战' },
  ];

  if (
    items.length === 4 &&
    items.some((it) => Array.isArray(it.children) && it.children.length > 0)
  ) {
    return items.map((group, idx) => ({
      label: group.label || defaultLetters[idx].label,
      children:
        group.children && group.children.length > 0
          ? group.children.slice(0, 4)
          : [{ label: group.desc || defaultLetters[idx].fallback }],
    }));
  }

  return defaultLetters.map((slot, idx) => {
    const src = items[idx];
    return {
      label: src?.label || slot.label,
      children: src?.children?.length
        ? src.children
        : [
            { label: src?.desc || src?.label || slot.fallback },
          ],
    };
  });
}

function normalizeHierarchyRoot(
  data: VisualStructuredData,
): VisualItem {
  if (
    data.items.length === 1 &&
    data.items[0].children &&
    data.items[0].children.length > 0
  ) {
    return data.items[0];
  }

  return {
    label: data.title || '核心主题',
    icon: 'layers',
    children: data.items.slice(0, 6).map((item) => ({
      label: item.label,
      desc: item.desc,
      icon: resolveIconKey(item.icon || item.label),
      ...(item.children && item.children.length > 0
        ? {
            children: item.children.slice(0, 4).map((sub) => ({
              label: sub.label,
              desc: sub.desc,
            })),
          }
        : {}),
    })),
  };
}

function normalizeChartValues(items: VisualItem[]): VisualItem[] {
  const flat = items.flatMap((it) =>
    it.children && it.children.length > 0 ? it.children : [it],
  );
  return flat.slice(0, 6).map((item, idx) => ({
    label: item.label,
    desc: item.desc,
    value:
      typeof item.value === 'number' && !Number.isNaN(item.value) && item.value > 0
        ? item.value
        : Math.max(15, 92 - idx * 14),
  }));
}

function normalizeFlatItems(items: VisualItem[]): VisualItem[] {
  const flat =
    items.length <= 2 && items.some((i) => i.children && i.children.length > 0)
      ? items.flatMap((parent) =>
          (parent.children ?? []).map((c) => ({
            label: c.label,
            desc: c.desc || parent.label,
            icon: resolveIconKey(c.icon || c.label),
            value: c.value,
          })),
        )
      : items;

  return flat.slice(0, 6).map((item) => ({
    label: item.label,
    desc: item.desc,
    icon: resolveIconKey(item.icon || `${item.label} ${item.desc ?? ''}`),
    ...(typeof item.value === 'number' ? { value: item.value } : {}),
  }));
}

/**
 * Converts structured data into the exact Data payload expected by @antv/infographic
 * for any chosen template ID, allowing seamless 1-click template switching.
 */
export function buildInfographicData(
  templateId: string,
  structured: VisualStructuredData,
): Data {
  const template = getTemplateById(templateId);
  const title = structured.title || '核心要点图解';
  const desc = structured.desc || '';

  if (templateId.startsWith('hierarchy-')) {
    const root = normalizeHierarchyRoot(structured);
    return {
      title,
      desc,
      root,
      items: [root],
    };
  }

  if (templateId === 'compare-swot') {
    const compares = normalizeSwotCompare(structured.items);
    return {
      title,
      desc,
      compares,
      items: compares,
    };
  }

  if (templateId.startsWith('compare-quadrant-')) {
    const base = normalizeFlatItems(structured.items);
    const padded = [...base];
    const defaults = ['核心象限 I', '核心象限 II', '核心象限 III', '核心象限 IV'];
    while (padded.length < 4) {
      padded.push({
        label: defaults[padded.length],
        desc: '点击双击可直接补充内容',
        icon: 'target',
      });
    }
    const items = padded.slice(0, 4);
    return { title, desc, lists: items, items };
  }

  if (templateId.startsWith('compare-')) {
    const compares = normalizeBinaryCompare(structured.items, title);
    return {
      title,
      desc,
      compares,
      items: compares,
    };
  }

  if (templateId.startsWith('chart-')) {
    const values = normalizeChartValues(structured.items);
    return {
      title,
      desc,
      values,
      items: values,
    };
  }

  const flatItems = normalizeFlatItems(structured.items);
  if (template.dataKey === 'sequences') {
    return { title, desc, sequences: flatItems, items: flatItems };
  }
  return { title, desc, lists: flatItems, items: flatItems };
}

function serializeItemsDsl(items: VisualItem[], indent: number): string[] {
  const pad = ' '.repeat(indent);
  const inner = ' '.repeat(indent + 2);
  const out: string[] = [];

  for (const item of items) {
    out.push(`${pad}- label ${sanitizeDslValue(item.label)}`);
    if (item.desc) {
      out.push(`${inner}desc ${sanitizeDslValue(item.desc)}`);
    }
    if (typeof item.value === 'number' && !Number.isNaN(item.value)) {
      out.push(`${inner}value ${item.value}`);
    }
    if (item.icon) {
      out.push(`${inner}icon ${sanitizeDslValue(item.icon)}`);
    }
    if (item.children && item.children.length > 0) {
      out.push(`${inner}children`);
      out.push(...serializeItemsDsl(item.children, indent + 4));
    }
  }
  return out;
}

/**
 * Generates clean, human-readable AntV Infographic DSL for inspection, copying, and Markdown export.
 */
export function buildInfographicDsl(
  templateId: string,
  structured: VisualStructuredData,
): string {
  const data = buildInfographicData(templateId, structured);
  const lines: string[] = [`infographic ${templateId}`, 'data'];

  if (data.title) {
    lines.push(`  title ${sanitizeDslValue(data.title)}`);
  }
  if (data.desc) {
    lines.push(`  desc ${sanitizeDslValue(data.desc)}`);
  }

  if (templateId.startsWith('hierarchy-') && 'root' in data && data.root) {
    lines.push('  root');
    lines.push(`    label ${sanitizeDslValue(data.root.label ?? '')}`);
    if (data.root.children && data.root.children.length > 0) {
      lines.push('    children');
      lines.push(...serializeItemsDsl(data.root.children as VisualItem[], 6));
    }
  } else if (templateId.startsWith('compare-') && !templateId.startsWith('compare-quadrant-')) {
    lines.push('  compares');
    lines.push(...serializeItemsDsl((data.items ?? []) as VisualItem[], 4));
  } else if (templateId.startsWith('chart-')) {
    lines.push('  values');
    lines.push(...serializeItemsDsl((data.items ?? []) as VisualItem[], 4));
  } else if (templateId.startsWith('sequence-')) {
    lines.push('  sequences');
    lines.push(...serializeItemsDsl((data.items ?? []) as VisualItem[], 4));
  } else {
    lines.push('  lists');
    lines.push(...serializeItemsDsl((data.items ?? []) as VisualItem[], 4));
  }

  return lines.join('\n');
}
