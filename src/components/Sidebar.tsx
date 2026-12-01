import { useMemo, useState } from 'react';
import {
  FileText,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useT } from '@/lib/i18n';

function countVisualBlocks(content: Record<string, unknown>): number {
  const nodes = Array.isArray(content?.content)
    ? (content.content as Array<{ type?: string }>)
    : [];
  return nodes.filter((n) => n.type === 'infographicBlock').length;
}

export function Sidebar() {
  const language = useAppStore((s) => s.language);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const documents = useAppStore((s) => s.documents);
  const activeDocId = useAppStore((s) => s.activeDocId);
  const setActiveDocId = useAppStore((s) => s.setActiveDocId);
  const createDocument = useAppStore((s) => s.createDocument);
  const deleteDocument = useAppStore((s) => s.deleteDocument);
  const restoreDemoDocuments = useAppStore((s) => s.restoreDemoDocuments);
  const addToast = useAppStore((s) => s.addToast);
  const t = useT(language);

  const [query, setQuery] = useState('');

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter((d) => d.title.toLowerCase().includes(q));
  }, [documents, query]);

  if (!sidebarOpen) return null;

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-zinc-200/80 bg-[#F6F6F4]">
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200/70 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 shadow-xs">
            <Zap className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-zinc-900">
              <span>{t.appName}</span>
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                MIT
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              {language === 'zh' ? '墨光 · 智能信息图' : 'Text to Visuals'}
            </p>
          </div>
        </div>
      </div>

      {/* Primary Action + Search */}
      <div className="space-y-2.5 p-3">
        <button
          type="button"
          onClick={createDocument}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t.newDoc}</span>
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchDocs}
            className="w-full rounded-lg border border-zinc-200/90 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-700 outline-none placeholder:text-zinc-400 focus:border-indigo-400"
          />
        </div>
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3">
        <div className="mb-1.5 flex items-center justify-between px-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t.documents} ({filteredDocs.length})
          </span>
        </div>

        <div className="space-y-1">
          {filteredDocs.map((doc) => {
            const active = doc.id === activeDocId;
            const visualCount = countVisualBlocks(doc.content);
            return (
              <div
                key={doc.id}
                onClick={() => setActiveDocId(doc.id)}
                className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition ${
                  active
                    ? 'bg-white text-zinc-900 shadow-2xs ring-1 ring-zinc-200/90'
                    : 'text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileText
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-indigo-600' : 'text-zinc-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">
                      {doc.title || t.emptyDocTitle}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-400">
                      {doc.tag && (
                        <span className="rounded bg-zinc-100 px-1 py-0.2 text-zinc-500">
                          {doc.tag}
                        </span>
                      )}
                      {visualCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-indigo-500">
                          <Sparkles className="h-2.5 w-2.5" />
                          {visualCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDocument(doc.id);
                  }}
                  title={t.deleteDoc}
                  className="rounded-md p-1 text-zinc-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Tips & Restore Demos */}
      <div className="border-t border-zinc-200/70 p-3 space-y-2">
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-2.5 text-[11px] leading-relaxed text-indigo-900/80">
          <div className="mb-0.5 flex items-center gap-1 font-semibold text-indigo-700">
            <Zap className="h-3 w-3 fill-current" />
            <span>{language === 'zh' ? '快捷玩法' : 'Quick Tip'}</span>
          </div>
          {language === 'zh'
            ? '悬停段落点左侧 ⚡，或划选任意文字，3 秒把枯燥文字变成高清矢量图。'
            : 'Hover any paragraph and click ⚡ on the left, or highlight text to spark an SVG visual.'}
        </div>

        <button
          type="button"
          onClick={() => {
            restoreDemoDocuments();
            addToast(
              language === 'zh' ? '已恢复全部内置示例文档' : 'Demo documents restored',
              'info',
            );
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-800 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{t.resetDemos}</span>
        </button>
      </div>
    </aside>
  );
}
