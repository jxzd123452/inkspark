import type {
  AspectRatioPreset,
  PalettePreset,
  VisualStyleMode,
} from '@/types';

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'mckinsey-indigo',
    nameZh: '商务靛蓝',
    nameEn: 'Executive Indigo',
    colorPrimary: '#4F46E5',
    colorBg: '#FFFFFF',
    darkBg: '#111827',
    palette: ['#4F46E5', '#2563EB', '#0EA5E9', '#6366F1', '#8B5CF6', '#14B8A6'],
    accentDot: '#4F46E5',
  },
  {
    id: 'editorial-morandi',
    nameZh: '莫兰迪杂志',
    nameEn: 'Editorial Morandi',
    colorPrimary: '#D97757',
    colorBg: '#FDFBF7',
    darkBg: '#1C1917',
    palette: ['#D97757', '#6B8E78', '#5B7C99', '#C89B54', '#9A6B7C', '#7D8A6B'],
    accentDot: '#D97757',
  },
  {
    id: 'napkin-warm',
    nameZh: '暖纸手账',
    nameEn: 'Warm Sketch',
    colorPrimary: '#EA580C',
    colorBg: '#FFFDF7',
    darkBg: '#18181B',
    palette: ['#F97316', '#EAB308', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'],
    accentDot: '#F97316',
  },
  {
    id: 'emerald-tech',
    nameZh: '翡翠极客',
    nameEn: 'Emerald Tech',
    colorPrimary: '#059669',
    colorBg: '#FFFFFF',
    darkBg: '#0B1320',
    palette: ['#059669', '#0D9488', '#0284C7', '#10B981', '#06B6D4', '#34D399'],
    accentDot: '#059669',
  },
  {
    id: 'sunset-coral',
    nameZh: '小红书珊瑚',
    nameEn: 'Coral Bloom',
    colorPrimary: '#E11D48',
    colorBg: '#FFFBFB',
    darkBg: '#1A1320',
    palette: ['#F43F5E', '#FB7185', '#F97316', '#A855F7', '#EC4899', '#F59E0B'],
    accentDot: '#F43F5E',
  },
  {
    id: 'obsidian-slate',
    nameZh: '极简石墨',
    nameEn: 'Monochrome Slate',
    colorPrimary: '#18181B',
    colorBg: '#FFFFFF',
    darkBg: '#09090B',
    palette: ['#18181B', '#3F3F46', '#52525B', '#4F46E5', '#71717A', '#27272A'],
    accentDot: '#27272A',
  },
];

export const ASPECT_RATIO_PRESETS: Array<{
  id: AspectRatioPreset;
  labelZh: string;
  labelEn: string;
  descZh: string;
  descEn: string;
  width?: number;
  height?: number;
}> = [
  {
    id: 'auto',
    labelZh: '自适应',
    labelEn: 'Auto',
    descZh: '按内容紧凑排布',
    descEn: 'Fit content naturally',
  },
  {
    id: '16:9',
    labelZh: '16:9 PPT',
    labelEn: '16:9 Slide',
    descZh: '汇报幻灯片 / 博客横图',
    descEn: 'Presentation slides',
    width: 960,
    height: 540,
  },
  {
    id: '3:4',
    labelZh: '3:4 小红书',
    labelEn: '3:4 Social',
    descZh: '竖屏知识卡片',
    descEn: 'Vertical knowledge card',
    width: 660,
    height: 880,
  },
  {
    id: '2.35:1',
    labelZh: '2.35:1 封面',
    labelEn: '2.35:1 Banner',
    descZh: '公众号头图 / 横幅',
    descEn: 'Article hero banner',
    width: 940,
    height: 400,
  },
  {
    id: '1:1',
    labelZh: '1:1 方形',
    labelEn: '1:1 Square',
    descZh: '朋友圈 / Instagram',
    descEn: 'Square card',
    width: 720,
    height: 720,
  },
];

export function getPaletteById(id: string): PalettePreset {
  return PALETTE_PRESETS.find((p) => p.id === id) ?? PALETTE_PRESETS[0];
}

export function buildThemeOptions(
  styleMode: VisualStyleMode,
  paletteId: string,
  transparentBg: boolean,
) {
  const preset = getPaletteById(paletteId);
  const isDark = styleMode === 'dark';
  const isHandDrawn = styleMode === 'hand-drawn';

  const colorBg = transparentBg
    ? 'transparent'
    : isDark
      ? preset.darkBg
      : preset.colorBg;

  const fontFamily = isHandDrawn
    ? "'LXGW WenKai', 'Inter', 'Noto Sans SC', sans-serif"
    : "'Inter', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return {
    theme: isDark ? 'dark' : isHandDrawn ? 'hand-drawn' : 'light',
    themeConfig: {
      colorPrimary: preset.colorPrimary,
      colorBg,
      palette: preset.palette,
      base: {
        text: {
          'font-family': fontFamily,
          ...(isDark ? { fill: '#F4F4F5' } : {}),
        },
      },
      ...(isHandDrawn
        ? {
            stylize: {
              type: 'rough' as const,
              roughness: 1.15,
              bowing: 1.1,
            },
          }
        : {
            stylize: null,
          }),
    },
  };
}
