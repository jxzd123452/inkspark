import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Infographic } from '@antv/infographic';
import type {
  AspectRatioPreset,
  VisualStructuredData,
  VisualStyleMode,
} from '@/types';
import { initInfographicResourceLoader } from '@/lib/icons';
import { buildInfographicData } from '@/lib/dsl';
import { ASPECT_RATIO_PRESETS, buildThemeOptions } from '@/lib/themes';

export interface InfographicCanvasHandle {
  getInstance: () => Infographic | null;
}

interface InfographicCanvasProps {
  templateId: string;
  structuredData: VisualStructuredData;
  styleMode: VisualStyleMode;
  paletteId: string;
  aspectRatio: AspectRatioPreset;
  transparentBg: boolean;
  customDsl?: string;
  useCustomDsl?: boolean;
}

const PLAIN_GRID_TEMPLATES = new Set([
  'list-grid-badge-card',
  'list-grid-candy-card-lite',
  'list-grid-ribbon-card',
]);

export const InfographicCanvas = forwardRef<
  InfographicCanvasHandle,
  InfographicCanvasProps
>(function InfographicCanvas(
  {
    templateId,
    structuredData,
    styleMode,
    paletteId,
    aspectRatio,
    transparentBg,
    customDsl,
    useCustomDsl = false,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<Infographic | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    getInstance: () => instanceRef.current,
  }));

  const ratioConfig =
    ASPECT_RATIO_PRESETS.find((r) => r.id === aspectRatio) ??
    ASPECT_RATIO_PRESETS[0];

  useEffect(() => {
    initInfographicResourceLoader();
    const el = containerRef.current;
    if (!el) return;

    setRenderError(null);

    if (instanceRef.current) {
      try {
        instanceRef.current.destroy();
      } catch {
        // ignore cleanup error
      }
      instanceRef.current = null;
    }
    el.innerHTML = '';

    try {
      const themeOpts = buildThemeOptions(styleMode, paletteId, transparentBg);
      const isFixedRatio = Boolean(ratioConfig.width && ratioConfig.height);
      const widthOpt = isFixedRatio ? ratioConfig.width : '100%';
      const heightOpt = isFixedRatio ? ratioConfig.height : undefined;

      // Auto-balance 2x2 grid when there are 2 or 4 items, or in vertical 3:4 social cards
      const gridDesignOverride =
        !useCustomDsl &&
        PLAIN_GRID_TEMPLATES.has(templateId) &&
        (structuredData.items.length === 4 ||
          structuredData.items.length === 2 ||
          aspectRatio === '3:4')
          ? {
              design: {
                structure: {
                  type: 'list-grid',
                  columns: 2,
                  gap: 24,
                },
              },
            }
          : {};

      const infographic = new Infographic({
        container: el,
        width: widthOpt,
        ...(heightOpt ? { height: heightOpt } : {}),
        padding: [24, 28, 24, 28],
        editable: true,
        ...themeOpts,
      });

      if (useCustomDsl && customDsl?.trim()) {
        infographic.render(customDsl);
        infographic.update({
          width: widthOpt,
          ...(heightOpt ? { height: heightOpt } : {}),
          padding: [24, 28, 24, 28],
          editable: true,
          ...themeOpts,
        });
      } else {
        const data = buildInfographicData(templateId, structuredData);
        infographic.render({
          template: templateId,
          data,
          width: widthOpt,
          ...(heightOpt ? { height: heightOpt } : {}),
          padding: [24, 28, 24, 28],
          editable: true,
          ...gridDesignOverride,
          ...themeOpts,
        });
      }

      // Ensure responsive SVG scales cleanly without overflowing column width
      const svgEl = el.querySelector('svg');
      if (svgEl) {
        svgEl.style.width = '100%';
        svgEl.style.maxWidth = '100%';
        svgEl.style.height = isFixedRatio ? '100%' : 'auto';
        svgEl.style.maxHeight = isFixedRatio ? '100%' : '560px';
        svgEl.style.display = 'block';
      }

      instanceRef.current = infographic;
    } catch (err) {
      setRenderError(
        err instanceof Error ? err.message : 'Failed to render infographic',
      );
    }

    return () => {
      if (instanceRef.current) {
        try {
          instanceRef.current.destroy();
        } catch {
          // ignore
        }
        instanceRef.current = null;
      }
    };
  }, [
    templateId,
    structuredData,
    styleMode,
    paletteId,
    aspectRatio,
    transparentBg,
    customDsl,
    useCustomDsl,
    ratioConfig.width,
    ratioConfig.height,
  ]);

  if (renderError) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/60 px-6 py-10 text-center">
        <p className="text-sm font-medium text-red-700">
          图表渲染遇到格式异常
        </p>
        <p className="mt-1 max-w-md text-xs text-red-500">{renderError}</p>
      </div>
    );
  }

  const isFixedRatio = Boolean(ratioConfig.width && ratioConfig.height);
  const aspectContainerStyle: React.CSSProperties = isFixedRatio
    ? {
        maxWidth: `${Math.min(ratioConfig.width!, 680)}px`,
        aspectRatio: `${ratioConfig.width} / ${ratioConfig.height}`,
        margin: '0 auto',
      }
    : {
        width: '100%',
      };

  return (
    <div
      className="relative flex w-full min-w-0 max-w-full items-center justify-center overflow-hidden"
      style={aspectContainerStyle}
    >
      <div
        ref={containerRef}
        className="flex w-full min-w-0 max-w-full items-center justify-center"
      />
    </div>
  );
});
