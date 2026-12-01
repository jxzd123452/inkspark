import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Plug,
  ShieldCheck,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import type { AIProviderId, AISettings, VisualStyleMode } from '@/types';
import { AI_PROVIDER_PRESETS, testAIConnection } from '@/lib/aiEngine';
import { PALETTE_PRESETS } from '@/lib/themes';
import { useAppStore } from '@/store/useAppStore';
import { useT } from '@/lib/i18n';

const MCP_SNIPPET = `{
  "mcpServers": {
    "inkspark": {
      "command": "node",
      "args": ["<path-to-inkspark>/mcp/server.mjs"]
    }
  }
}`;

export function SettingsModal() {
  const settingsOpen = useAppStore((s) => s.settingsOpen);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const language = useAppStore((s) => s.language);
  const aiSettings = useAppStore((s) => s.aiSettings);
  const updateAISettings = useAppStore((s) => s.updateAISettings);
  const addToast = useAppStore((s) => s.addToast);
  const t = useT(language);

  const [activeTab, setActiveTab] = useState<'model' | 'mcp'>('model');
  const [draft, setDraft] = useState<AISettings>(aiSettings);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (settingsOpen) {
      setDraft(aiSettings);
      setTestResult(null);
    }
  }, [settingsOpen, aiSettings]);

  if (!settingsOpen) return null;

  const activePreset =
    AI_PROVIDER_PRESETS.find((p) => p.id === draft.providerId) ??
    AI_PROVIDER_PRESETS[0];

  const handleSelectProvider = (providerId: AIProviderId) => {
    const preset =
      AI_PROVIDER_PRESETS.find((p) => p.id === providerId) ??
      AI_PROVIDER_PRESETS[0];
    setDraft((prev) => ({
      ...prev,
      providerId,
      baseUrl: preset.baseUrl,
      model: preset.defaultModel,
    }));
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testAIConnection(draft);
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = () => {
    updateAISettings(draft);
    addToast(t.savedToast, 'success');
    setSettingsOpen(false);
  };

  const handleClearKey = () => {
    const cleared = { ...draft, apiKey: '' };
    setDraft(cleared);
    updateAISettings(cleared);
    addToast(
      language === 'zh'
        ? '已切换回免 Key 本地智能引擎'
        : 'Switched back to Zero-Key local engine',
      'info',
    );
  };

  const handleCopyMcp = async () => {
    try {
      await navigator.clipboard.writeText(MCP_SNIPPET);
      setCopiedMcp(true);
      addToast(t.copiedConfig, 'success');
      setTimeout(() => setCopiedMcp(false), 1800);
    } catch {
      addToast('Copy failed', 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-xs"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Tab Switcher */}
        <div className="border-b border-zinc-100 px-6 pt-4 pb-3">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900">
                {activeTab === 'model' ? (
                  <ShieldCheck className="h-5 w-5 text-indigo-600" />
                ) : (
                  <Plug className="h-5 w-5 text-indigo-600" />
                )}
                <span>
                  {activeTab === 'model' ? t.settingsTitle : t.mcpTitle}
                </span>
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                {activeTab === 'model' ? t.settingsDesc : t.mcpDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              aria-label={language === 'zh' ? '关闭设置' : 'Close settings'}
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('model')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                activeTab === 'model'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t.modelTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mcp')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                activeTab === 'mcp'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <Plug className="h-3.5 w-3.5" />
              <span>{t.mcpTab}</span>
            </button>
          </div>
        </div>

        {/* Tab 1: BYOK Model Provider Settings */}
        {activeTab === 'model' ? (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-zinc-700">
                  {t.provider}
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {AI_PROVIDER_PRESETS.map((preset) => {
                    const selected = preset.id === draft.providerId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectProvider(preset.id)}
                        className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition cursor-pointer ${
                          selected
                            ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/15'
                            : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="truncate text-xs font-semibold text-zinc-900">
                            {language === 'zh' ? preset.nameZh : preset.name}
                          </span>
                        </div>
                        <div className="mt-1 flex w-full items-center gap-1.5">
                          <span className="truncate font-mono text-[10px] text-zinc-400">
                            {preset.defaultModel}
                          </span>
                          {preset.badge && language === 'zh' && (
                            <span className="shrink-0 rounded bg-amber-100 px-1 py-0.2 text-[9px] font-semibold text-amber-800">
                              {preset.badge}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-zinc-700">
                    <span>{t.apiKey}</span>
                    {!activePreset.requiresKey && (
                      <span className="text-[10px] font-normal text-emerald-600">
                        {language === 'zh' ? '本地无需 Key' : 'Optional for local'}
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={draft.apiKey}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, apiKey: e.target.value }))
                      }
                      placeholder={
                        activePreset.requiresKey ? 'sk-...' : 'ollama (optional)'
                      }
                      className="w-full rounded-xl border border-zinc-200 py-2 pl-8 pr-9 font-mono text-xs text-zinc-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((v) => !v)}
                      aria-label={showKey ? 'Hide API key' : 'Show API key'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                    >
                      {showKey ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                    {t.modelName}
                  </label>
                  <input
                    type="text"
                    value={draft.model}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, model: e.target.value }))
                    }
                    placeholder="deepseek-chat"
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 font-mono text-xs text-zinc-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                  {activePreset.models.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {activePreset.models.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, model: m }))}
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] transition cursor-pointer ${
                            draft.model === m
                              ? 'bg-indigo-600 text-white'
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  {t.baseUrl}
                </label>
                <input
                  type="text"
                  value={draft.baseUrl}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, baseUrl: e.target.value }))
                  }
                  placeholder="https://api.deepseek.com/v1"
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 font-mono text-xs text-zinc-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              {testResult && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    testResult.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                    {t.defaultStyle}
                  </label>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'clean', label: t.styleClean },
                        { id: 'hand-drawn', label: t.styleHand },
                        { id: 'dark', label: t.styleDark },
                      ] as Array<{ id: VisualStyleMode; label: string }>
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({ ...p, defaultStyle: item.id }))
                        }
                        className={`flex-1 rounded-lg border py-1.5 text-xs font-medium transition cursor-pointer ${
                          draft.defaultStyle === item.id
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                    {t.defaultPalette}
                  </label>
                  <div className="flex items-center gap-2 py-1">
                    {PALETTE_PRESETS.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({ ...p, defaultPaletteId: pal.id }))
                        }
                        title={language === 'zh' ? pal.nameZh : pal.nameEn}
                        aria-label={language === 'zh' ? pal.nameZh : pal.nameEn}
                        className={`h-6 w-6 rounded-full transition cursor-pointer ${
                          draft.defaultPaletteId === pal.id
                            ? 'scale-110 ring-2 ring-zinc-900 ring-offset-2'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: pal.accentDot }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50/70 px-6 py-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 cursor-pointer"
                >
                  {testing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{testing ? t.testing : t.testConn}</span>
                </button>
                {draft.apiKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="text-xs text-zinc-500 underline-offset-2 hover:text-zinc-800 hover:underline cursor-pointer"
                  >
                    {t.clearKey}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800 cursor-pointer"
              >
                {t.saveSettings}
              </button>
            </div>
          </>
        ) : (
          /* Tab 2: Native MCP Server Integration Guide */
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div className="rounded-xl border border-zinc-200 bg-zinc-900 p-4 text-zinc-100">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs text-zinc-300">
                  <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                  mcp_config.json (Claude Code / Cursor / Antigravity)
                </span>
                <button
                  type="button"
                  onClick={handleCopyMcp}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-400 cursor-pointer"
                >
                  {copiedMcp ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{t.copyConfig}</span>
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
                {MCP_SNIPPET}
              </pre>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                {
                  name: 'list_infographic_templates',
                  zh: '列出全部 24+ 精选商业模板、配色与手绘/暗黑风格',
                  en: 'Discover curated templates, palettes & styles',
                },
                {
                  name: 'render_infographic_svg',
                  zh: '零浏览器直出独立高清 .svg 文件写入 docs/ 目录',
                  en: 'Render standalone .svg directly to disk (zero browser)',
                },
                {
                  name: 'generate_infographic_dsl',
                  zh: '输出规范的 AntV Infographic DSL 代码块',
                  en: 'Output clean AntV Infographic DSL for Markdown',
                },
              ].map((tool) => (
                <div
                  key={tool.name}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3"
                >
                  <div className="font-mono text-[11px] font-bold text-indigo-600">
                    {tool.name}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-600">
                    {language === 'zh' ? tool.zh : tool.en}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-indigo-900">
              <strong>{language === 'zh' ? '使用示例：' : 'Example Prompt:'}</strong>{' '}
              {language === 'zh'
                ? '在 Claude Code 或 Cursor 中直接说：“读取我这个仓库的架构，调用 inkspark 的 render_infographic_svg 工具生成一张手绘风格的架构图保存到 docs/architecture.svg，并插进 README.md。”'
                : 'Ask Claude Code or Cursor: "Analyze this repo architecture, call inkspark render_infographic_svg in hand-drawn style to save docs/architecture.svg, and embed it in README.md."'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
