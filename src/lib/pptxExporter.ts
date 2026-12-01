import PptxGenJS from 'pptxgenjs';
import type { Infographic } from '@antv/infographic';
import type { VisualStructuredData, VisualStyleMode } from '@/types';
import { getPaletteById } from './themes';
import { sanitizeFilename } from './exporters';

function stripHash(hex: string): string {
  return hex.replace(/^#/, '').toUpperCase();
}

/**
 * Exports a 2-slide commercial-grade PowerPoint (.pptx):
 * - Slide 1: 100% Natively Editable PowerPoint shapes, cards, arrows, and text boxes
 *            styled with the user's chosen InkSpark palette & theme.
 * - Slide 2: Pixel-perfect 3x HD snapshot from AntV Infographic (preserving sketch textures & icons).
 */
export async function exportInfographicPPTX(
  structured: VisualStructuredData,
  styleMode: VisualStyleMode,
  paletteId: string,
  instance: Infographic | null,
): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'InkSpark Studio';
  pptx.title = structured.title || 'InkSpark Infographic';

  const palette = getPaletteById(paletteId);
  const isDark = styleMode === 'dark';
  const bgHex = stripHash(isDark ? palette.darkBg : palette.colorBg);
  const cardBgHex = isDark ? '1E293B' : 'F8FAFC';
  const borderHex = isDark ? '334155' : 'E2E8F0';
  const titleColor = isDark ? 'F8FAFC' : '111827';
  const subColor = isDark ? '94A3B8' : '64748B';
  const bodyColor = isDark ? 'CBD5E1' : '475569';
  const colors = palette.palette.map(stripHash);
  const fontFace = 'Microsoft YaHei';

  // ==================== SLIDE 1: NATIVE EDITABLE LAYOUT ====================
  const slide1 = pptx.addSlide();
  slide1.background = { color: bgHex };

  // Title & Subtitle
  slide1.addText(structured.title || 'Core Infographic', {
    x: 0.6,
    y: 0.4,
    w: 8.8,
    h: 0.6,
    fontSize: 24,
    bold: true,
    color: titleColor,
    fontFace,
    align: 'center',
  });

  if (structured.desc) {
    slide1.addText(structured.desc, {
      x: 0.8,
      y: 1.0,
      w: 8.4,
      h: 0.35,
      fontSize: 12,
      color: subColor,
      fontFace,
      align: 'center',
    });
  }

  const items = structured.items.slice(0, 6);
  const topY = 1.6;

  if (structured.category === 'compare' && items.length === 2 && items[0].children) {
    // Native Side-by-Side VS Layout
    items.forEach((side, sideIdx) => {
      const colX = sideIdx === 0 ? 0.55 : 5.25;
      const accent = colors[sideIdx % colors.length];

      // Column header pill
      slide1.addShape(pptx.ShapeType.roundRect, {
        x: colX,
        y: topY,
        w: 4.2,
        h: 0.55,
        fill: { color: accent },
        line: { color: accent, pt: 0 },
        rectRadius: 0.12,
      });
      slide1.addText(side.label, {
        x: colX,
        y: topY,
        w: 4.2,
        h: 0.55,
        fontSize: 15,
        bold: true,
        color: 'FFFFFF',
        fontFace,
        align: 'center',
        valign: 'middle',
      });

      const children = (side.children ?? []).slice(0, 4);
      children.forEach((child, ci) => {
        const cy = topY + 0.72 + ci * 0.82;
        slide1.addShape(pptx.ShapeType.roundRect, {
          x: colX,
          y: cy,
          w: 4.2,
          h: 0.72,
          fill: { color: cardBgHex },
          line: { color: borderHex, pt: 1 },
          rectRadius: 0.08,
        });
        slide1.addShape(pptx.ShapeType.rect, {
          x: colX,
          y: cy + 0.12,
          w: 0.08,
          h: 0.48,
          fill: { color: accent },
          line: { color: accent, pt: 0 },
        });
        slide1.addText(
          [
            { text: child.label + (child.desc ? '\n' : ''), options: { bold: true, fontSize: 12, color: titleColor } },
            ...(child.desc ? [{ text: child.desc, options: { fontSize: 10, color: bodyColor } }] : []),
          ],
          {
            x: colX + 0.2,
            y: cy + 0.06,
            w: 3.85,
            h: 0.6,
            fontFace,
            valign: 'middle',
          },
        );
      });
    });

    // Center VS badge
    slide1.addShape(pptx.ShapeType.ellipse, {
      x: 4.72,
      y: topY + 1.5,
      w: 0.56,
      h: 0.56,
      fill: { color: stripHash(palette.colorPrimary) },
      line: { color: bgHex, pt: 2 },
    });
    slide1.addText('VS', {
      x: 4.72,
      y: topY + 1.5,
      w: 0.56,
      h: 0.56,
      fontSize: 12,
      bold: true,
      color: 'FFFFFF',
      fontFace,
      align: 'center',
      valign: 'middle',
    });
  } else if (structured.category === 'chart') {
    // Native editable PPTX chart
    const chartData = [
      {
        name: structured.title,
        labels: items.map((it) => it.label),
        values: items.map((it) => it.value ?? 50),
      },
    ];
    slide1.addChart(pptx.ChartType.bar, chartData, {
      x: 0.8,
      y: topY,
      w: 8.4,
      h: 3.5,
      barDir: 'col',
      chartColors: colors.slice(0, items.length),
      showValue: true,
      valAxisLabelColor: subColor,
      catAxisLabelColor: titleColor,
      dataLabelColor: titleColor,
    });
  } else if (structured.category === 'sequence' || structured.category === 'cycle') {
    // Native Horizontal Step Cards with Chevron Arrows
    const count = Math.max(1, items.length);
    const totalW = 9.0;
    const arrowGap = 0.25;
    const cardW = (totalW - arrowGap * (count - 1)) / count;
    const startX = 0.5;

    items.forEach((item, idx) => {
      const cx = startX + idx * (cardW + arrowGap);
      const accent = colors[idx % colors.length];

      // Top colored header chevron / pill
      slide1.addShape(pptx.ShapeType.chevron, {
        x: cx,
        y: topY + 0.1,
        w: cardW,
        h: 0.52,
        fill: { color: accent },
        line: { color: accent, pt: 0 },
      });
      slide1.addText(`0${idx + 1}`, {
        x: cx,
        y: topY + 0.1,
        w: cardW,
        h: 0.52,
        fontSize: 14,
        bold: true,
        color: 'FFFFFF',
        fontFace,
        align: 'center',
        valign: 'middle',
      });

      // Editable body card
      slide1.addShape(pptx.ShapeType.roundRect, {
        x: cx,
        y: topY + 0.78,
        w: cardW,
        h: 2.35,
        fill: { color: cardBgHex },
        line: { color: borderHex, pt: 1 },
        rectRadius: 0.1,
      });

      slide1.addText(item.label, {
        x: cx + 0.12,
        y: topY + 0.94,
        w: cardW - 0.24,
        h: 0.5,
        fontSize: 13,
        bold: true,
        color: titleColor,
        fontFace,
        align: 'center',
        valign: 'middle',
      });

      if (item.desc) {
        slide1.addText(item.desc, {
          x: cx + 0.12,
          y: topY + 1.5,
          w: cardW - 0.24,
          h: 1.45,
          fontSize: 10.5,
          color: bodyColor,
          fontFace,
          align: 'center',
          valign: 'top',
        });
      }
    });
  } else {
    // Native Bento Grid (2x2 for 4 items, 3-col otherwise)
    const cols = items.length === 4 || items.length === 2 ? 2 : 3;
    const rows = Math.ceil(items.length / cols);
    const gapX = 0.3;
    const gapY = 0.28;
    const cardW = (8.8 - gapX * (cols - 1)) / cols;
    const cardH = rows === 1 ? 2.8 : 1.55;
    const startX = 0.6;

    items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * (cardW + gapX);
      const cy = topY + row * (cardH + gapY);
      const accent = colors[idx % colors.length];

      slide1.addShape(pptx.ShapeType.roundRect, {
        x: cx,
        y: cy,
        w: cardW,
        h: cardH,
        fill: { color: cardBgHex },
        line: { color: borderHex, pt: 1 },
        rectRadius: 0.12,
      });

      // Top accent strip
      slide1.addShape(pptx.ShapeType.rect, {
        x: cx + 0.18,
        y: cy,
        w: 0.8,
        h: 0.08,
        fill: { color: accent },
        line: { color: accent, pt: 0 },
      });

      slide1.addText(item.label, {
        x: cx + 0.2,
        y: cy + 0.22,
        w: cardW - 0.4,
        h: 0.42,
        fontSize: 14,
        bold: true,
        color: titleColor,
        fontFace,
      });

      const subText = item.children?.length
        ? item.children.map((c) => `• ${c.label}`).join('\n')
        : item.desc ?? '';

      if (subText) {
        slide1.addText(subText, {
          x: cx + 0.2,
          y: cy + 0.68,
          w: cardW - 0.4,
          h: cardH - 0.8,
          fontSize: 10.5,
          color: bodyColor,
          fontFace,
          valign: 'top',
        });
      }
    });
  }

  // Subtle footer on Slide 1
  slide1.addText('Created with InkSpark · Native Editable Slide', {
    x: 0.5,
    y: 5.22,
    w: 9.0,
    h: 0.25,
    fontSize: 8.5,
    color: subColor,
    fontFace,
    align: 'right',
  });

  // ==================== SLIDE 2: 3x HD VECTOR RENDER ====================
  if (instance) {
    try {
      const pngDataUrl = await instance.toDataURL({
        type: 'png',
        dpr: 3,
        removeBackground: false,
      });
      const slide2 = pptx.addSlide();
      slide2.background = { color: bgHex };
      slide2.addImage({
        data: pngDataUrl,
        x: 0.5,
        y: 0.35,
        w: 9.0,
        h: 4.8,
        sizing: { type: 'contain', w: 9.0, h: 4.8 },
      });
      slide2.addText('InkSpark · 3× Ultra-HD Studio Render', {
        x: 0.5,
        y: 5.22,
        w: 9.0,
        h: 0.25,
        fontSize: 8.5,
        color: subColor,
        fontFace,
        align: 'right',
      });
    } catch {
      // If snapshot fails, Slide 1 editable PPTX still downloads cleanly
    }
  }

  await pptx.writeFile({
    fileName: `${sanitizeFilename(structured.title || 'inkspark-slide')}.pptx`,
  });
}
