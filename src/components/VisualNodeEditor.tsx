import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Language, VisualItem, VisualStructuredData } from '@/types';
import { getIconSvg, ICON_CATALOG, resolveIconKey } from '@/lib/icons';
import { useT } from '@/lib/i18n';

interface VisualNodeEditorProps {
  data: VisualStructuredData;
  language: Language;
  onChange: (next: VisualStructuredData) => void;
  onClose: () => void;
}

export function VisualNodeEditor({
  data,
  language,
  onChange,
  onClose,
}: VisualNodeEditorProps) {
  const t = useT(language);
  const [openIconTarget, setOpenIconTarget] = useState<string | null>(null);

  const updateItem = (idx: number, patch: Partial<VisualItem>) => {
    const nextItems = data.items.map((item, i) =>
      i === idx ? { ...item, ...patch } : item,
    );
    onChange({ ...data, items: nextItems });
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const nextItems = [...data.items];
    const [moved] = nextItems.splice(idx, 1);
    nextItems.splice(target, 0, moved);
    onChange({ ...data, items: nextItems });
  };

  const removeItem = (idx: number) => {
    if (data.items.length <= 1) return;
    onChange({
      ...data,
      items: data.items.filter((_, i) => i !== idx),
    });
  };

  const addItem = () => {
    if (data.items.length >= 6) return;
    const isZh = language === 'zh';
    const nextIdx = data.items.length + 1;
    const newItem: VisualItem = {
      label: isZh ? `新要点 ${nextIdx}` : `Item ${nextIdx}`,
      desc: isZh ? '补充核心说明文字' : 'Add concise explanation',
      icon: 'spark',
      ...(data.category === 'chart' ? { value: 50 } : {}),
    };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const updateChild = (
    parentIdx: number,
    childIdx: number,
    patch: Partial<VisualItem>,
  ) => {
    const nextItems = data.items.map((item, i) => {
      if (i !== parentIdx) return item;
      const children = (item.children ?? []).map((c, ci) =>
        ci === childIdx ? { ...c, ...patch } : c,
      );
      return { ...item, children };
    });
    onChange({ ...data, items: nextItems });
  };

  const addChild = (parentIdx: number) => {
    const nextItems = data.items.map((item, i) => {
      if (i !== parentIdx) return item;
      const children = item.children ?? [];
      if (children.length >= 4) return item;
      return {
        ...item,
        children: [
          ...children,
          {
            label: language === 'zh' ? '子要点' : 'Sub-item',
            desc: language === 'zh' ? '简短补充说明' : 'Brief detail',
            icon: 'check',
          },
        ],
      };
    });
    onChange({ ...data, items: nextItems });
  };

  const removeChild = (parentIdx: number, childIdx: number) => {
    const nextItems = data.items.map((item, i) => {
      if (i !== parentIdx) return item;
      const children = (item.children ?? []).filter((_, ci) => ci !== childIdx);
      return { ...item, children };
    });
    onChange({ ...data, items: nextItems });
  };

  const renderIconPicker = (
    targetKey: string,
    currentIcon: string | undefined,
    onPick: (iconKey: string) => void,
  ) => {
    const isOpen = openIconTarget === targetKey;
    const resolved = resolveIconKey(currentIcon);
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenIconTarget(isOpen ? null : targetKey)}
          title={language === 'zh' ? '点击更换图标' : 'Click to swap icon'}
          aria-label={language === 'zh' ? '更换节点图标' : 'Change node icon'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-indigo-600 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer"
        >
          <span
            className="h-4 w-4 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: getIconSvg(resolved) }}
          />
        </button>

        {isOpen && (
          <div className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-xl border border-zinc-200 bg-white p-2.5 shadow-xl">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-zinc-500">
              <span>{language === 'zh' ? '选择矢量图标 (24)' : 'Choose Icon (24)'}</span>
              <button
                type="button"
                onClick={() => setOpenIconTarget(null)}
                className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {ICON_CATALOG.map((ic) => (
                <button
                  key={ic.key}
                  type="button"
                  title={language === 'zh' ? ic.nameZh : ic.nameEn}
                  onClick={() => {
                    onPick(ic.key);
                    setOpenIconTarget(null);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer ${
                    ic.key === resolved
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                      : 'border-transparent text-zinc-600 hover:border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  <span
                    className="h-4 w-4 [&>svg]:h-full [&>svg]:w-full"
                    dangerouslySetInnerHTML={{ __html: ic.svg }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="border-t border-zinc-200 bg-[#FAFAFA] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-bold text-zinc-800">
          {t.editNodes} ({data.items.length})
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addItem}
            disabled={data.items.length >= 6}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>{t.addNode}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close node editor"
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Title & Subtitle */}
      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
            {t.titleLabel}
          </label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => onChange({ ...data, title: e.target.value })}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 outline-none focus:border-indigo-400"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
            {t.subtitleLabel}
          </label>
          <input
            type="text"
            value={data.desc ?? ''}
            onChange={(e) => onChange({ ...data, desc: e.target.value })}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      {/* Node Rows */}
      <div className="space-y-2">
        {data.items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-zinc-200/90 bg-white p-2.5 shadow-2xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              {renderIconPicker(`item-${idx}`, item.icon, (icon) =>
                updateItem(idx, { icon }),
              )}

              <input
                type="text"
                value={item.label}
                onChange={(e) => updateItem(idx, { label: e.target.value })}
                placeholder={t.nodeLabelPh}
                className="w-36 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-zinc-800 outline-none focus:border-indigo-400"
              />

              <input
                type="text"
                value={item.desc ?? ''}
                onChange={(e) => updateItem(idx, { desc: e.target.value })}
                placeholder={t.nodeDescPh}
                className="min-w-[160px] flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 outline-none focus:border-indigo-400"
              />

              {data.category === 'chart' && (
                <input
                  type="number"
                  value={item.value ?? 50}
                  onChange={(e) =>
                    updateItem(idx, { value: Number(e.target.value) || 0 })
                  }
                  className="w-20 rounded-lg border border-zinc-200 px-2 py-1.5 font-mono text-xs text-zinc-700 outline-none focus:border-indigo-400"
                />
              )}

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => moveItem(idx, -1)}
                  disabled={idx === 0}
                  title="Move up"
                  className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(idx, 1)}
                  disabled={idx === data.items.length - 1}
                  title="Move down"
                  className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={data.items.length <= 1}
                  title="Delete node"
                  className="rounded-md p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Optional nested children for Compare / Hierarchy */}
            {item.children && item.children.length > 0 && (
              <div className="mt-2 space-y-1.5 border-l-2 border-indigo-100 pl-3 ml-3">
                {item.children.map((child, ci) => (
                  <div key={ci} className="flex flex-wrap items-center gap-1.5">
                    {renderIconPicker(`child-${idx}-${ci}`, child.icon, (icon) =>
                      updateChild(idx, ci, { icon }),
                    )}
                    <input
                      type="text"
                      value={child.label}
                      onChange={(e) =>
                        updateChild(idx, ci, { label: e.target.value })
                      }
                      placeholder={t.nodeLabelPh}
                      className="w-32 rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-800 outline-none focus:border-indigo-400"
                    />
                    <input
                      type="text"
                      value={child.desc ?? ''}
                      onChange={(e) =>
                        updateChild(idx, ci, { desc: e.target.value })
                      }
                      placeholder={t.nodeDescPh}
                      className="min-w-[140px] flex-1 rounded-md border border-zinc-200 px-2 py-1 text-xs text-zinc-600 outline-none focus:border-indigo-400"
                    />
                    <button
                      type="button"
                      onClick={() => removeChild(idx, ci)}
                      className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {item.children.length < 4 && (
                  <button
                    type="button"
                    onClick={() => addChild(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{t.addSubNode}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
