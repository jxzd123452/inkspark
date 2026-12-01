import type { Infographic } from '@antv/infographic';

export function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'inkspark-visual'
  );
}

export async function exportInfographicPNG(
  instance: Infographic,
  filename: string,
  options: { dpr?: number; removeBackground?: boolean } = {},
): Promise<void> {
  const dataUrl = await instance.toDataURL({
    type: 'png',
    dpr: options.dpr ?? 3,
    removeBackground: options.removeBackground ?? false,
  });
  triggerDownload(dataUrl, `${sanitizeFilename(filename)}.png`);
}

export async function exportInfographicSVG(
  instance: Infographic,
  filename: string,
  options: { removeBackground?: boolean } = {},
): Promise<void> {
  const dataUrl = await instance.toDataURL({
    type: 'svg',
    embedResources: true,
    removeBackground: options.removeBackground ?? false,
  });
  triggerDownload(dataUrl, `${sanitizeFilename(filename)}.svg`);
}

export async function copyInfographicPNGToClipboard(
  instance: Infographic,
  options: { dpr?: number; removeBackground?: boolean } = {},
): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return false;
  }
  const dataUrl = await instance.toDataURL({
    type: 'png',
    dpr: options.dpr ?? 2,
    removeBackground: options.removeBackground ?? false,
  });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Exports a TipTap JSON document into clean Markdown with embedded AntV Infographic DSL blocks.
 */
export function exportDocumentToMarkdown(
  title: string,
  content: Record<string, unknown>,
): string {
  const lines: string[] = [];
  const docNodes = Array.isArray(content?.content)
    ? (content.content as Array<Record<string, unknown>>)
    : [];

  const extractInlineText = (node: Record<string, unknown>): string => {
    if (node.type === 'text') {
      let txt = String(node.text ?? '');
      const marks = Array.isArray(node.marks)
        ? (node.marks as Array<Record<string, unknown>>)
        : [];
      for (const mark of marks) {
        if (mark.type === 'bold') txt = `**${txt}**`;
        else if (mark.type === 'italic') txt = `*${txt}*`;
        else if (mark.type === 'code') txt = `\`${txt}\``;
      }
      return txt;
    }
    const children = Array.isArray(node.content)
      ? (node.content as Array<Record<string, unknown>>)
      : [];
    return children.map(extractInlineText).join('');
  };

  for (const node of docNodes) {
    const type = String(node.type ?? '');
    if (type === 'heading') {
      const level = Number((node.attrs as Record<string, unknown>)?.level ?? 2);
      lines.push(`${'#'.repeat(level)} ${extractInlineText(node)}`, '');
    } else if (type === 'paragraph') {
      const txt = extractInlineText(node);
      if (txt.trim()) lines.push(txt, '');
    } else if (type === 'bulletList') {
      const items = Array.isArray(node.content)
        ? (node.content as Array<Record<string, unknown>>)
        : [];
      for (const item of items) {
        lines.push(`- ${extractInlineText(item)}`);
      }
      lines.push('');
    } else if (type === 'orderedList') {
      const items = Array.isArray(node.content)
        ? (node.content as Array<Record<string, unknown>>)
        : [];
      items.forEach((item, idx) => {
        lines.push(`${idx + 1}. ${extractInlineText(item)}`);
      });
      lines.push('');
    } else if (type === 'blockquote') {
      lines.push(`> ${extractInlineText(node)}`, '');
    } else if (type === 'infographicBlock') {
      const attrs = (node.attrs ?? {}) as Record<string, unknown>;
      const dsl = String(attrs.customDsl ?? '');
      if (dsl.trim()) {
        lines.push('```infographic', dsl.trim(), '```', '');
      }
    }
  }

  const md = lines.join('\n').trim() || `# ${title}\n`;
  return md;
}

export function downloadTextFile(
  content: string,
  filename: string,
  mime = 'text/markdown;charset=utf-8',
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
