export type Language = 'zh' | 'en';

export type VisualCategory =
  | 'sequence'
  | 'list'
  | 'compare'
  | 'hierarchy'
  | 'cycle'
  | 'chart';

export type VisualStyleMode = 'clean' | 'hand-drawn' | 'dark';

export type AspectRatioPreset = 'auto' | '16:9' | '3:4' | '2.35:1' | '1:1';

export interface TemplateDefinition {
  id: string;
  nameZh: string;
  nameEn: string;
  category: VisualCategory;
  dataKey: 'sequences' | 'lists' | 'compares' | 'root' | 'values';
  descriptionZh: string;
  descriptionEn: string;
  supportsIcons: boolean;
  recommendedCount: [number, number];
}

export interface PalettePreset {
  id: string;
  nameZh: string;
  nameEn: string;
  colorPrimary: string;
  colorBg: string;
  darkBg: string;
  palette: string[];
  accentDot: string;
}

export interface VisualItem {
  label: string;
  desc?: string;
  value?: number;
  icon?: string;
  children?: VisualItem[];
}

export interface VisualStructuredData {
  category: VisualCategory;
  title: string;
  desc?: string;
  items: VisualItem[];
}

export interface VisualHistoryEntry {
  templateId: string;
  category: VisualCategory;
  structuredData: VisualStructuredData;
  styleMode: VisualStyleMode;
  paletteId: string;
  label: string;
  timestamp: number;
}

export interface InfographicBlockAttrs {
  id: string;
  sourceText: string;
  templateId: string;
  category: VisualCategory;
  styleMode: VisualStyleMode;
  paletteId: string;
  aspectRatio: AspectRatioPreset;
  transparentBg: boolean;
  customDsl: string;
  structuredData: VisualStructuredData;
  history?: VisualHistoryEntry[];
  historyIndex?: number;
  isGenerating?: boolean;
  streamStatus?: string;
  errorMessage?: string;
}

export interface InkDocument {
  id: string;
  title: string;
  content: Record<string, unknown>;
  updatedAt: number;
  createdAt: number;
  isDemo?: boolean;
  tag?: string;
}

export type AIProviderId =
  | 'deepseek'
  | 'siliconflow'
  | 'dashscope'
  | 'moonshot'
  | 'openai'
  | 'gemini'
  | 'openrouter'
  | 'ollama'
  | 'custom';

export interface AIProviderPreset {
  id: AIProviderId;
  name: string;
  nameZh: string;
  baseUrl: string;
  defaultModel: string;
  models: string[];
  requiresKey: boolean;
  docUrl: string;
  badge?: string;
}

export interface AISettings {
  providerId: AIProviderId;
  apiKey: string;
  baseUrl: string;
  model: string;
  defaultStyle: VisualStyleMode;
  defaultPaletteId: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
