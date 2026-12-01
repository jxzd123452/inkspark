import {
  FileDown,
  Globe,
  Loader2,
  PanelLeft,
  Settings2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useT } from '@/lib/i18n';
import { getProviderPreset } from '@/lib/aiEngine';
import {
  downloadTextFile,
  exportDocumentToMarkdown,
  sanitizeFilename,
} from '@/lib/exporters';

interface HeaderProps {
  isAutoIllustrating: boolean;
  onAutoIllustrate: () => void;
}

export function Header({
  isAutoIllustrating,
  onAutoIllustrate,
}: HeaderProps) {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const documents = useAppStore((s) => s.documents);
  const activeDocId = useAppStore((s) => s.activeDocId);
  const updateDocumentTitle = useAppStore((s) => s.updateDocumentTitle);
  const aiSettings = useAppStore((s) => s.aiSettings);
  const addToast = useAppStore((s) => s.addToast);
  const t = useT(language);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? documents[0];
  const provider = getProviderPreset(aiSettings.providerId);
  const hasRealAI =
    Boolean(aiSettings.baseUrl.trim()) &&
    (!provider.requiresKey || Boolean(aiSettings.apiKey.trim()));

  const handleExportMd = () => {
    if (!activeDoc) return;
    const md = exportDocumentToMarkdown(activeDoc.title, activeDoc.content);
    downloadTextFile(md, `${sanitizeFilename(activeDoc.title)}.md`);
    addToast(t.exportedMd, 'success');
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200/80 bg-white/90 px-3 sm:px-5 backdrop-blur-md">
      {/* Left: Sidebar toggle + inline document title */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
          title="Toggle sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="h-4 w-px bg-zinc-200" />

        {activeDoc && (
          <input
            type="text"
            value={activeDoc.title}
            onChange={(e) => updateDocumentTitle(activeDoc.id, e.target.value)}
            placeholder={t.emptyDocTitle}
            className="min-w-0 flex-1 truncate rounded-md bg-transparent px-1.5 py-1 text-sm font-semibold text-zinc-800 outline-none focus:bg-zinc-100/80"
          />
        )}
      </div>

      {/* Right: Studio Actions */}
      <div className="flex items-center gap-2">
        {/* Whole-Document Auto-Illustrate */}
        <button
          type="button"
          onClick={onAutoIllustrate}
          disabled={isAutoIllustrating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
        >
          {isAutoIllustrating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Wand2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {isAutoIllustrating ? t.autoIllustrating : t.autoIllustrate}
          </span>
        </button>

        {/* Export Markdown */}
        <button
          type="button"
          onClick={handleExportMd}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 cursor-pointer"
          title={t.exportMd}
        >
          <FileDown className="h-3.5 w-3.5 text-zinc-500" />
          <span className="hidden md:inline">{t.exportMd}</span>
        </button>

        {/* Language Toggle */}
        <button
          type="button"
          onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 cursor-pointer"
          title="Switch Language"
        >
          <Globe className="h-3.5 w-3.5 text-zinc-400" />
          <span>{language === 'zh' ? 'EN' : '中文'}</span>
        </button>

        {/* BYOK / AI Settings Status Pill */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
            hasRealAI
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80'
              : 'border-amber-200 bg-amber-50/80 text-amber-800 hover:bg-amber-100/80'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              hasRealAI ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span className="hidden sm:inline">
            {hasRealAI ? provider.name : t.demoMode}
          </span>
          <Settings2 className="h-3.5 w-3.5 opacity-75" />
        </button>
      </div>
    </header>
  );
}
