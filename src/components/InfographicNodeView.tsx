import { useMemo, useRef, useState } from 'react';
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import {
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  FileCode2,
  Grid2x2,
  Layers,
  Loader2,
  Moon,
  PenTool,
  Presentation,
  Redo2,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react';
import type {
  AspectRatioPreset,
  InfographicBlockAttrs,
  VisualCategory,
  VisualHistoryEntry,
  VisualStructuredData,
  VisualStyleMode,
} from '@/types';
import {
  InfographicCanvas,
  type InfographicCanvasHandle,
} from './InfographicCanvas';
import { VisualNodeEditor } from './VisualNodeEditor';
import {
  CATEGORY_LABELS,
  CURATED_TEMPLATES,
  getCompatibleTemplates,
  getTemplateById,
} from '@/lib/templates';
import { ASPECT_RATIO_PRESETS, PALETTE_PRESETS } from '@/lib/themes';
import { buildInfographicDsl } from '@/lib/dsl';
import {
  copyInfographicPNGToClipboard,
  exportInfographicPNG,
  exportInfographicSVG,
} from '@/lib/exporters';
import { exportInfographicPPTX } from '@/lib/pptxExporter';
import {
  refineVisualWithInstruction,
  streamVisualFromText,
} from '@/lib/aiEngine';
import { useAppStore } from '@/store/useAppStore';
import { useT } from '@/lib/i18n';

export function InfographicNodeView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: NodeViewProps) {
  const attrs = node.attrs as InfographicBlockAttrs;
  const language = useAppStore((s) => s.language);
  const aiSettings = useAppStore((s) => s.aiSettings);
  const addToast = useAppStore((s) => s.addToast);
  const t = useT(language);

  const canvasRef = useRef<InfographicCanvasHandle>(null);

  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showRatioMenu, setShowRatioMenu] = useState(false);
  const [showDslEditor, setShowDslEditor] = useState(false);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [showRefineBar, setShowRefineBar] = useState(false);
  const [refineInput, setRefineInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const [useCustomDsl, setUseCustomDsl] = useState(false);
  const [dslDraft, setDslDraft] = useState(
    attrs.customDsl ||
      buildInfographicDsl(attrs.templateId, attrs.structuredData),
  );
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [pickerCategory, setPickerCategory] = useState<VisualCategory | 'all'>(
    'all',
  );

  const currentTemplate = getTemplateById(attrs.templateId);
  const quickVariants = useMemo(
    () => getCompatibleTemplates(attrs.category).slice(0, 4),
    [attrs.category],
  );

  // Version history helpers
  const historyList: VisualHistoryEntry[] = useMemo(() => {
    if (Array.isArray(attrs.history) && attrs.history.length > 0) {
      return attrs.history;
    }
    return [
      {
        templateId: attrs.templateId,
        category: attrs.category,
        structuredData: attrs.structuredData,
        styleMode: attrs.styleMode,
        paletteId: attrs.paletteId,
        label: language === 'zh' ? '初始版本' : 'Initial',
        timestamp: Date.now(),
      },
    ];
  }, [
    attrs.history,
    attrs.templateId,
    attrs.category,
    attrs.structuredData,
    attrs.styleMode,
    attrs.paletteId,
    language,
  ]);

  const currentHistIdx =
    typeof attrs.historyIndex === 'number' &&
    attrs.historyIndex >= 0 &&
    attrs.historyIndex < historyList.length
      ? attrs.historyIndex
      : historyList.length - 1;

  const canUndo = currentHistIdx > 0;
  const canRedo = currentHistIdx < historyList.length - 1;

  const commitVersion = (
    nextState: {
      templateId: string;
      category: VisualCategory;
      structuredData: VisualStructuredData;
      styleMode?: VisualStyleMode;
      paletteId?: string;
    },
    label: string,
  ) => {
    const resolvedStyle = nextState.styleMode ?? attrs.styleMode;
    const resolvedPalette = nextState.paletteId ?? attrs.paletteId;
    const nextDsl = buildInfographicDsl(
      nextState.templateId,
      nextState.structuredData,
    );
    const trimmed = historyList.slice(0, currentHistIdx + 1);
    const entry: VisualHistoryEntry = {
      templateId: nextState.templateId,
      category: nextState.category,
      structuredData: nextState.structuredData,
      styleMode: resolvedStyle,
      paletteId: resolvedPalette,
      label,
      timestamp: Date.now(),
    };
    const nextHistory = [...trimmed, entry].slice(-12);
    setUseCustomDsl(false);
    setDslDraft(nextDsl);
    updateAttributes({
      templateId: nextState.templateId,
      category: nextState.category,
      structuredData: nextState.structuredData,
      styleMode: resolvedStyle,
      paletteId: resolvedPalette,
      customDsl: nextDsl,
      history: nextHistory,
      historyIndex: nextHistory.length - 1,
      isGenerating: false,
      streamStatus: '',
      errorMessage: '',
    });
  };

  const handleUndo = () => {
    if (!canUndo) return;
    const targetIdx = currentHistIdx - 1;
    const snap = historyList[targetIdx];
    const nextDsl = buildInfographicDsl(snap.templateId, snap.structuredData);
    setUseCustomDsl(false);
    setDslDraft(nextDsl);
    updateAttributes({
      templateId: snap.templateId,
      category: snap.category,
      structuredData: snap.structuredData,
      styleMode: snap.styleMode,
      paletteId: snap.paletteId,
      customDsl: nextDsl,
      history: historyList,
      historyIndex: targetIdx,
    });
  };

  const handleRedo = () => {
    if (!canRedo) return;
    const targetIdx = currentHistIdx + 1;
    const snap = historyList[targetIdx];
    const nextDsl = buildInfographicDsl(snap.templateId, snap.structuredData);
    setUseCustomDsl(false);
    setDslDraft(nextDsl);
    updateAttributes({
      templateId: snap.templateId,
      category: snap.category,
      structuredData: snap.structuredData,
      styleMode: snap.styleMode,
      paletteId: snap.paletteId,
      customDsl: nextDsl,
      history: historyList,
      historyIndex: targetIdx,
    });
  };

  const handleTemplateSwitch = (newTemplateId: string) => {
    const tmpl = getTemplateById(newTemplateId);
    commitVersion(
      {
        templateId: newTemplateId,
        category: tmpl.category,
        structuredData: attrs.structuredData,
      },
      language === 'zh' ? tmpl.nameZh : tmpl.nameEn,
    );
    setShowTemplatePicker(false);
  };

  const handleNodeDataEdit = (nextData: VisualStructuredData) => {
    const nextDsl = buildInfographicDsl(attrs.templateId, nextData);
    setUseCustomDsl(false);
    setDslDraft(nextDsl);
    updateAttributes({
      structuredData: nextData,
      customDsl: nextDsl,
    });
  };

  const handleRefineSubmit = async (instructionText?: string) => {
    const prompt = (instructionText ?? refineInput).trim();
    if (!prompt || isRefining) return;
    setIsRefining(true);
    try {
      const res = await refineVisualWithInstruction(
        attrs.structuredData,
        attrs.templateId,
        prompt,
        aiSettings,
      );
      commitVersion(
        {
          templateId: res.templateId,
          category: res.structuredData.category,
          structuredData: res.structuredData,
          styleMode: res.styleMode,
          paletteId: res.paletteId,
        },
        prompt.slice(0, 14),
      );
      setRefineInput('');
      addToast(res.summary, 'success');
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Refinement failed',
        'error',
      );
    } finally {
      setIsRefining(false);
    }
  };

  const handleRegenerate = async (preferredCat?: VisualCategory) => {
    if (!attrs.sourceText?.trim()) return;
    updateAttributes({
      isGenerating: true,
      streamStatus:
        language === 'zh' ? '正在重新流式绘制...' : 'Re-streaming canvas...',
      errorMessage: '',
    });
    try {
      const result = await streamVisualFromText(
        attrs.sourceText,
        aiSettings,
        (progress) => {
          const partialDsl = buildInfographicDsl(
            progress.templateId,
            progress.structuredData,
          );
          setDslDraft(partialDsl);
          updateAttributes({
            templateId: progress.templateId,
            category: progress.structuredData.category,
            structuredData: progress.structuredData,
            customDsl: partialDsl,
            isGenerating: true,
            streamStatus: progress.statusText,
          });
        },
        preferredCat,
      );
      commitVersion(
        {
          templateId: result.templateId,
          category: result.structuredData.category,
          structuredData: result.structuredData,
        },
        language === 'zh' ? '重新生成' : 'Regenerated',
      );
      addToast(
        result.usedAI ? t.generatedByAI : t.generatedLocally,
        'success',
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed';
      updateAttributes({
        isGenerating: false,
        streamStatus: '',
        errorMessage: msg,
      });
      addToast(msg, 'error');
    }
  };

  const handleCopyPng = async () => {
    const inst = canvasRef.current?.getInstance();
    if (!inst) return;
    setExporting('copy');
    try {
      const ok = await copyInfographicPNGToClipboard(inst, {
        dpr: 2,
        removeBackground: attrs.transparentBg,
      });
      if (ok) {
        setCopiedJustNow(true);
        addToast(t.copiedPng, 'success');
        setTimeout(() => setCopiedJustNow(false), 1800);
      } else {
        await exportInfographicPNG(
          inst,
          attrs.structuredData.title || 'inkspark',
          { dpr: 3, removeBackground: attrs.transparentBg },
        );
        addToast(t.copiedFallback, 'info');
      }
    } catch {
      try {
        await exportInfographicPNG(
          inst,
          attrs.structuredData.title || 'inkspark',
          { dpr: 3, removeBackground: attrs.transparentBg },
        );
        addToast(t.copiedFallback, 'info');
      } catch (e) {
        addToast(e instanceof Error ? e.message : 'Export failed', 'error');
      }
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPng = async () => {
    const inst = canvasRef.current?.getInstance();
    if (!inst) return;
    setExporting('png');
    try {
      await exportInfographicPNG(
        inst,
        attrs.structuredData.title || 'inkspark',
        { dpr: 3, removeBackground: attrs.transparentBg },
      );
      addToast(t.downloadedPng, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'PNG export failed', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadSvg = async () => {
    const inst = canvasRef.current?.getInstance();
    if (!inst) return;
    setExporting('svg');
    try {
      await exportInfographicSVG(
        inst,
        attrs.structuredData.title || 'inkspark',
        { removeBackground: attrs.transparentBg },
      );
      addToast(t.downloadedSvg, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'SVG export failed', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPptx = async () => {
    const inst = canvasRef.current?.getInstance() ?? null;
    setExporting('pptx');
    try {
      await exportInfographicPPTX(
        attrs.structuredData,
        attrs.styleMode,
        attrs.paletteId,
        inst,
      );
      addToast(t.downloadedPptx, 'success');
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'PPTX export failed',
        'error',
      );
    } finally {
      setExporting(null);
    }
  };

  const handleApplyDsl = () => {
    setUseCustomDsl(true);
    updateAttributes({ customDsl: dslDraft });
    addToast(
      language === 'zh' ? '已实时应用 DSL 代码' : 'DSL applied live',
      'success',
    );
  };

  const handleResetDsl = () => {
    const fresh = buildInfographicDsl(attrs.templateId, attrs.structuredData);
    setDslDraft(fresh);
    setUseCustomDsl(false);
    updateAttributes({ customDsl: fresh });
  };

  const currentRatio =
    ASPECT_RATIO_PRESETS.find((r) => r.id === attrs.aspectRatio) ??
    ASPECT_RATIO_PRESETS[0];

  const isDark = attrs.styleMode === 'dark';

  const filteredTemplates =
    pickerCategory === 'all'
      ? CURATED_TEMPLATES
      : CURATED_TEMPLATES.filter((tm) => tm.category === pickerCategory);

  const quickRefineChips =
    language === 'zh'
      ? [
          '精简文案',
          '加一个持续复盘节点',
          attrs.category === 'sequence' ? '改成转化漏斗图' : '改成思维导图',
          '切换为手绘风',
        ]
      : [
          'Make concise',
          'Add a next step',
          attrs.category === 'sequence' ? 'Switch to funnel' : 'Switch to mindmap',
          'Sketch style',
        ];

  const hasRenderableItems =
    Array.isArray(attrs.structuredData?.items) &&
    attrs.structuredData.items.length > 0;

  return (
    <NodeViewWrapper
      className="my-6 select-none"
      data-drag-handle=""
      contentEditable={false}
    >
      <div
        className={`group relative w-full max-w-full rounded-2xl border transition-all duration-200 ${
          selected
            ? 'border-indigo-400 ring-4 ring-indigo-500/10'
            : 'border-zinc-200/90 hover:border-zinc-300'
        } bg-white shadow-[0_2px_12px_-4px_rgba(0,0,0,0.06)]`}
      >
        {/* Top Studio Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-zinc-50/75 px-3 py-2 rounded-t-2xl">
          {/* Left: Layout switcher & Quick variants */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowTemplatePicker((v) => !v);
                  setShowRatioMenu(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-indigo-300 hover:text-indigo-600 cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5 text-indigo-500" />
                <span>
                  {language === 'zh'
                    ? currentTemplate.nameZh
                    : currentTemplate.nameEn}
                </span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {showTemplatePicker && (
                <div className="absolute left-0 top-full z-40 mt-2 w-[340px] sm:w-[440px] rounded-xl border border-zinc-200 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setPickerCategory('all')}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                        pickerCategory === 'all'
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                      }`}
                    >
                      {language === 'zh' ? '全部 (28)' : 'All (28)'}
                    </button>
                    {(Object.keys(CATEGORY_LABELS) as VisualCategory[]).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setPickerCategory(cat)}
                          className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                            pickerCategory === cat
                              ? 'bg-zinc-900 text-white'
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                          }`}
                        >
                          {language === 'zh'
                            ? CATEGORY_LABELS[cat].zh
                            : CATEGORY_LABELS[cat].en}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                    {filteredTemplates.map((tmpl) => {
                      const active = tmpl.id === attrs.templateId;
                      return (
                        <button
                          key={tmpl.id}
                          type="button"
                          onClick={() => handleTemplateSwitch(tmpl.id)}
                          className={`flex flex-col items-start rounded-lg border p-2 text-left transition cursor-pointer ${
                            active
                              ? 'border-indigo-500 bg-indigo-50/70'
                              : 'border-zinc-100 bg-zinc-50/50 hover:border-zinc-300 hover:bg-white'
                          }`}
                        >
                          <span className="text-xs font-semibold text-zinc-800">
                            {language === 'zh' ? tmpl.nameZh : tmpl.nameEn}
                          </span>
                          <span className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                            {language === 'zh'
                              ? tmpl.descriptionZh
                              : tmpl.descriptionEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Instant 1-Click Variant Chips */}
            <div className="hidden 2xl:flex items-center gap-1 border-l border-zinc-200 pl-2">
              {quickVariants.map((variant) => {
                const isActive = variant.id === attrs.templateId;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => handleTemplateSwitch(variant.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                    }`}
                  >
                    {language === 'zh' ? variant.nameZh : variant.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Style, Palette, Ratio, History, Editors */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Version History Undo / Redo */}
            {historyList.length > 1 && (
              <div className="inline-flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-white px-1 py-0.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  title={t.undo}
                  aria-label={t.undo}
                  className="rounded p-1 text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
                >
                  <Undo2 className="h-3 w-3" />
                </button>
                <span className="px-1 font-mono text-[10px] font-semibold text-zinc-500">
                  v{currentHistIdx + 1}/{historyList.length}
                </span>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={!canRedo}
                  title={t.redo}
                  aria-label={t.redo}
                  className="rounded p-1 text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
                >
                  <Redo2 className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Style Mode Segmented Toggle */}
            <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5">
              {(
                [
                  { id: 'clean', icon: Sun, label: t.styleClean },
                  { id: 'hand-drawn', icon: PenTool, label: t.styleHand },
                  { id: 'dark', icon: Moon, label: t.styleDark },
                ] as Array<{
                  id: VisualStyleMode;
                  icon: typeof Sun;
                  label: string;
                }>
              ).map((mode) => {
                const Icon = mode.icon;
                const active = attrs.styleMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updateAttributes({ styleMode: mode.id })}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                      active
                        ? 'bg-zinc-900 text-white'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                    title={mode.label}
                  >
                    <Icon className="h-3 w-3" />
                    <span className="hidden sm:inline">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Palette Swatches */}
            <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5">
              {PALETTE_PRESETS.map((pal) => {
                const active = pal.id === attrs.paletteId;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => updateAttributes({ paletteId: pal.id })}
                    title={language === 'zh' ? pal.nameZh : pal.nameEn}
                    aria-label={language === 'zh' ? pal.nameZh : pal.nameEn}
                    className={`h-3.5 w-3.5 rounded-full transition-transform cursor-pointer ${
                      active
                        ? 'scale-115 ring-2 ring-zinc-900 ring-offset-1'
                        : 'opacity-75 hover:scale-110 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: pal.accentDot }}
                  />
                );
              })}
            </div>

            {/* Aspect Ratio Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowRatioMenu((v) => !v);
                  setShowTemplatePicker(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-[11px] font-medium text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 cursor-pointer"
                title="Aspect Ratio"
              >
                <Grid2x2 className="h-3 w-3" />
                <span>
                  {language === 'zh'
                    ? currentRatio.labelZh
                    : currentRatio.labelEn}
                </span>
              </button>
              {showRatioMenu && (
                <div className="absolute right-0 top-full z-40 mt-1.5 w-48 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl">
                  {ASPECT_RATIO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        updateAttributes({
                          aspectRatio: preset.id as AspectRatioPreset,
                        });
                        setShowRatioMenu(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition cursor-pointer ${
                        preset.id === attrs.aspectRatio
                          ? 'bg-indigo-50 font-semibold text-indigo-700'
                          : 'text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <span>
                        {language === 'zh' ? preset.labelZh : preset.labelEn}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {language === 'zh' ? preset.descZh : preset.descEn}
                      </span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-zinc-100" />
                  <label className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100">
                    <span>{t.transparentBg}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(attrs.transparentBg)}
                      onChange={(e) =>
                        updateAttributes({ transparentBg: e.target.checked })
                      }
                      className="h-3.5 w-3.5 accent-indigo-600"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* AI Refine Bar Toggle */}
            <button
              type="button"
              onClick={() => setShowRefineBar((v) => !v)}
              title={t.aiRefine}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                showRefineBar
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-indigo-200 bg-indigo-50/80 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <Wand2 className="h-3 w-3" />
              <span className="hidden sm:inline">{t.aiRefine}</span>
            </button>

            {/* Visual Node Editor Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowNodeEditor((v) => !v);
                setShowDslEditor(false);
              }}
              title={t.editNodes}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                showNodeEditor
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span className="hidden md:inline">{t.editNodes}</span>
            </button>

            {/* DSL Code Toggle */}
            <button
              type="button"
              onClick={() => {
                setShowDslEditor((v) => !v);
                setShowNodeEditor(false);
              }}
              title={t.dslCode}
              aria-label={t.dslCode}
              className={`rounded-lg border p-1.5 transition cursor-pointer ${
                showDslEditor
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-600'
                  : 'border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleRegenerate()}
              disabled={attrs.isGenerating}
              title={t.regenerate}
              aria-label={t.regenerate}
              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-500 transition hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${attrs.isGenerating ? 'animate-spin' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={deleteNode}
              title={t.deleteDoc}
              aria-label={t.deleteDoc}
              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Conversational Multi-Turn AI Refine Bar */}
        {showRefineBar && (
          <div className="border-b border-indigo-100 bg-indigo-50/45 px-3.5 py-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleRefineSubmit();
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-indigo-500" />
                <input
                  type="text"
                  value={refineInput}
                  onChange={(e) => setRefineInput(e.target.value)}
                  placeholder={t.refinePlaceholder}
                  disabled={isRefining}
                  className="w-full rounded-xl border border-indigo-200 bg-white py-2 pl-8 pr-3 text-xs text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
              <button
                type="submit"
                disabled={isRefining || !refineInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
              >
                {isRefining ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{isRefining ? t.refining : t.refineSend}</span>
              </button>
            </form>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {quickRefineChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isRefining}
                  onClick={() => void handleRefineSubmit(chip)}
                  className="rounded-full border border-indigo-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-600 hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  ✨ {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Canvas Viewport (supports live progressive streaming draw!) */}
        <div
          className={`relative overflow-hidden px-4 py-6 transition-colors ${
            attrs.transparentBg
              ? 'bg-checkerboard'
              : isDark
                ? 'bg-[#0F172A]'
                : 'bg-white'
          }`}
        >
          {attrs.isGenerating && !hasRenderableItems ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center gap-3">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Sparkles className="h-6 w-6 animate-pulse" />
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                <span>{attrs.streamStatus || t.generating}</span>
              </div>
              <p className="max-w-md truncate text-xs text-zinc-400">
                “{attrs.sourceText.slice(0, 72)}...”
              </p>
            </div>
          ) : (
            <>
              <InfographicCanvas
                ref={canvasRef}
                templateId={attrs.templateId}
                structuredData={attrs.structuredData}
                styleMode={attrs.styleMode}
                paletteId={attrs.paletteId}
                aspectRatio={attrs.aspectRatio}
                transparentBg={Boolean(attrs.transparentBg)}
                customDsl={attrs.customDsl}
                useCustomDsl={useCustomDsl}
              />
              {attrs.isGenerating && (
                <div className="mt-3 flex justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700 shadow-2xs">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>{attrs.streamStatus || t.generating}</span>
                  </span>
                </div>
              )}
            </>
          )}

          {attrs.errorMessage && (
            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {attrs.errorMessage}
            </div>
          )}
        </div>

        {/* Visual Node & Icon Editor Drawer */}
        {showNodeEditor && (
          <VisualNodeEditor
            data={attrs.structuredData}
            language={language}
            onChange={handleNodeDataEdit}
            onClose={() => setShowNodeEditor(false)}
          />
        )}

        {/* Optional DSL Code Editor Drawer */}
        {showDslEditor && (
          <div
            className="border-t border-zinc-200 p-3.5"
            style={{ backgroundColor: '#111827', color: '#F3F4F6' }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                <FileCode2 className="h-3.5 w-3.5 text-indigo-400" />
                AntV Infographic DSL
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleResetDsl}
                  className="rounded-md bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-zinc-100 transition hover:bg-zinc-600 cursor-pointer"
                >
                  {t.resetDsl}
                </button>
                <button
                  type="button"
                  onClick={handleApplyDsl}
                  className="rounded-md bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-400 cursor-pointer"
                >
                  {t.applyDsl}
                </button>
              </div>
            </div>
            <textarea
              value={dslDraft}
              onChange={(e) => setDslDraft(e.target.value)}
              spellCheck={false}
              rows={9}
              style={{
                backgroundColor: '#1E293B',
                color: '#E2E8F0',
                caretColor: '#38BDF8',
              }}
              className="w-full rounded-lg border border-slate-700 p-3 font-mono text-xs leading-relaxed outline-none focus:border-indigo-400"
            />
          </div>
        )}

        {/* Bottom Action & Export Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50/50 px-3.5 py-2 rounded-b-2xl">
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span>{t.doubleClickTip}</span>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyPng}
              disabled={attrs.isGenerating || exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-2xs transition hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
            >
              {copiedJustNow ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{t.copyPng}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={attrs.isGenerating || exporting !== null}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.downloadPng}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={attrs.isGenerating || exporting !== null}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
            >
              <FileCode2 className="h-3.5 w-3.5 text-indigo-500" />
              <span>{t.downloadSvg}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPptx}
              disabled={attrs.isGenerating || exporting !== null}
              className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50/80 px-2.5 py-1.5 text-xs font-semibold text-orange-700 transition hover:border-orange-300 hover:bg-orange-100/80 disabled:opacity-50 cursor-pointer"
            >
              {exporting === 'pptx' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Presentation className="h-3.5 w-3.5 text-orange-600" />
              )}
              <span>{t.downloadPptx}</span>
            </button>
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
}
