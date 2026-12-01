import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { BubbleMenu, EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Heading2,
  Italic,
  List,
  Plus,
  Quote,
  Zap,
} from 'lucide-react';
import { InfographicExtension } from '@/extensions/InfographicExtension';
import type { InkDocument, InfographicBlockAttrs } from '@/types';
import { streamVisualFromText } from '@/lib/aiEngine';
import { buildInfographicDsl } from '@/lib/dsl';
import { useAppStore } from '@/store/useAppStore';
import { useT } from '@/lib/i18n';

export interface TipTapEditorHandle {
  triggerAutoIllustrate: () => Promise<void>;
  insertBlankVisual: () => void;
}

interface TipTapEditorProps {
  doc: InkDocument;
}

interface HoveredBlockInfo {
  top: number;
  posAfter: number;
  text: string;
}

export const TipTapEditor = forwardRef<TipTapEditorHandle, TipTapEditorProps>(
  function TipTapEditor({ doc }, ref) {
    const language = useAppStore((s) => s.language);
    const aiSettings = useAppStore((s) => s.aiSettings);
    const updateDocumentContent = useAppStore((s) => s.updateDocumentContent);
    const updateDocumentTitle = useAppStore((s) => s.updateDocumentTitle);
    const addToast = useAppStore((s) => s.addToast);
    const t = useT(language);

    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const [hoveredBlock, setHoveredBlock] = useState<HoveredBlockInfo | null>(
      null,
    );
    const hoverClearTimer = useRef<number | null>(null);

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
        }),
        Placeholder.configure({
          placeholder: t.placeholder,
        }),
        InfographicExtension,
      ],
      content: doc.content,
      onUpdate: ({ editor: ed }) => {
        const json = ed.getJSON() as Record<string, unknown>;
        updateDocumentContent(doc.id, json);

        // Sync H1 heading as document title if present
        const firstNode = Array.isArray(json.content)
          ? (json.content[0] as Record<string, unknown> | undefined)
          : undefined;
        if (firstNode?.type === 'heading' && Array.isArray(firstNode.content)) {
          const headingText = (firstNode.content as Array<{ text?: string }>)
            .map((c) => c.text ?? '')
            .join('')
            .trim();
          if (headingText && headingText !== doc.title) {
            updateDocumentTitle(doc.id, headingText.slice(0, 60));
          }
        }
      },
    });

    const updateBlockById = useCallback(
      (blockId: string, patch: Partial<InfographicBlockAttrs>) => {
        if (!editor) return;
        const { state, view } = editor;
        let targetPos: number | null = null;
        let currentAttrs: Record<string, unknown> = {};

        state.doc.descendants((node, pos) => {
          if (
            node.type.name === 'infographicBlock' &&
            node.attrs.id === blockId
          ) {
            targetPos = pos;
            currentAttrs = node.attrs;
            return false;
          }
          return true;
        });

        if (targetPos !== null) {
          const tr = state.tr.setNodeMarkup(targetPos, undefined, {
            ...currentAttrs,
            ...patch,
          });
          view.dispatch(tr);
        }
      },
      [editor],
    );

    const sparkTextAtPosition = useCallback(
      async (sourceText: string, insertPos: number) => {
        if (!editor) return;
        const cleanText = sourceText.trim();
        if (cleanText.length < 8) {
          addToast(t.noVisualCandidates, 'info');
          return;
        }

        const blockId = `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const placeholderAttrs: InfographicBlockAttrs = {
          id: blockId,
          sourceText: cleanText,
          templateId: 'list-row-horizontal-icon-arrow',
          category: 'sequence',
          styleMode: aiSettings.defaultStyle,
          paletteId: aiSettings.defaultPaletteId,
          aspectRatio: 'auto',
          transparentBg: false,
          customDsl: '',
          structuredData: {
            category: 'sequence',
            title: cleanText.slice(0, 14),
            items: [],
          },
          history: [],
          historyIndex: -1,
          isGenerating: true,
          streamStatus:
            language === 'zh'
              ? '正在分析逻辑结构...'
              : 'Analyzing logical structure...',
        };

        const safePos = Math.min(insertPos, editor.state.doc.content.size);
        editor
          .chain()
          .focus()
          .insertContentAt(safePos, {
            type: 'infographicBlock',
            attrs: placeholderAttrs,
          })
          .run();

        try {
          const result = await streamVisualFromText(
            cleanText,
            aiSettings,
            (progress) => {
              const partialDsl = buildInfographicDsl(
                progress.templateId,
                progress.structuredData,
              );
              updateBlockById(blockId, {
                templateId: progress.templateId,
                category: progress.structuredData.category,
                structuredData: progress.structuredData,
                customDsl: partialDsl,
                isGenerating: true,
                streamStatus: progress.statusText,
              });
            },
          );
          const dsl = buildInfographicDsl(
            result.templateId,
            result.structuredData,
          );
          const initialEntry = {
            templateId: result.templateId,
            category: result.structuredData.category,
            structuredData: result.structuredData,
            styleMode: aiSettings.defaultStyle,
            paletteId: aiSettings.defaultPaletteId,
            label: language === 'zh' ? '初始生成' : 'Initial',
            timestamp: Date.now(),
          };
          updateBlockById(blockId, {
            templateId: result.templateId,
            category: result.structuredData.category,
            structuredData: result.structuredData,
            customDsl: dsl,
            history: [initialEntry],
            historyIndex: 0,
            isGenerating: false,
            streamStatus: '',
            errorMessage: '',
          });
          addToast(
            result.usedAI ? t.generatedByAI : t.generatedLocally,
            'success',
          );
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Failed to generate visual';
          updateBlockById(blockId, {
            isGenerating: false,
            streamStatus: '',
            errorMessage: msg,
          });
          addToast(msg, 'error');
        }
      },
      [editor, aiSettings, language, addToast, t, updateBlockById],
    );

    const handleSparkSelection = () => {
      if (!editor) return;
      const { from, to } = editor.state.selection;
      if (from === to) return;
      const selectedText = editor.state.doc.textBetween(from, to, '\n').trim();
      const resolvedTo = editor.state.doc.resolve(to);
      const insertPos =
        resolvedTo.depth >= 1 ? resolvedTo.after(1) : editor.state.doc.content.size;
      void sparkTextAtPosition(selectedText, insertPos);
    };

    const insertBlankVisual = useCallback(() => {
      if (!editor) return;
      const blockId = `vis-${Date.now()}`;
      const isZh = language === 'zh';
      const structuredData = {
        category: 'list' as const,
        title: isZh ? '自定义核心要点' : 'Key Highlights',
        desc: isZh ? '双击任意节点即可就地编辑文字' : 'Double-click any node to edit inline',
        items: isZh
          ? [
              { label: '核心观点一', desc: '简洁提炼关键结论', icon: 'bulb' },
              { label: '核心观点二', desc: '一键切换 28 套商业模板', icon: 'layers' },
              { label: '核心观点三', desc: '无损导出 3x PNG / SVG', icon: 'rocket' },
            ]
          : [
              { label: 'First Point', desc: 'Distill your core insight', icon: 'bulb' },
              { label: 'Second Point', desc: 'Switch across 28 curated layouts', icon: 'layers' },
              { label: 'Third Point', desc: 'Export crisp 3x PNG & SVG', icon: 'rocket' },
            ],
      };
      const templateId = 'list-grid-candy-card-lite';
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'infographicBlock',
          attrs: {
            id: blockId,
            sourceText: structuredData.title,
            templateId,
            category: 'list',
            styleMode: aiSettings.defaultStyle,
            paletteId: aiSettings.defaultPaletteId,
            aspectRatio: 'auto',
            transparentBg: false,
            customDsl: buildInfographicDsl(templateId, structuredData),
            structuredData,
            isGenerating: false,
          },
        })
        .run();
    }, [editor, language, aiSettings]);

    const triggerAutoIllustrate = useCallback(async () => {
      if (!editor) return;
      const candidates: Array<{ text: string; insertPos: number }> = [];
      const topChildren: Array<{
        type: string;
        text: string;
        posAfter: number;
      }> = [];

      let offset = 0;
      editor.state.doc.forEach((child) => {
        const size = child.nodeSize;
        topChildren.push({
          type: child.type.name,
          text: child.textContent.trim(),
          posAfter: offset + size,
        });
        offset += size;
      });

      for (let i = 0; i < topChildren.length; i++) {
        const cur = topChildren[i];
        const next = topChildren[i + 1];
        if (
          (cur.type === 'paragraph' ||
            cur.type === 'bulletList' ||
            cur.type === 'orderedList') &&
          cur.text.length >= 24 &&
          next?.type !== 'infographicBlock'
        ) {
          candidates.push({ text: cur.text, insertPos: cur.posAfter });
        }
      }

      if (candidates.length === 0) {
        addToast(t.noVisualCandidates, 'info');
        return;
      }

      // Pick up to 2 highest-value sections and insert from bottom to top so positions stay valid
      const chosen = candidates.slice(0, 2).reverse();
      for (const item of chosen) {
        await sparkTextAtPosition(item.text, item.insertPos);
      }
      addToast(t.autoIllustrateDone, 'success');
    }, [editor, addToast, t, sparkTextAtPosition]);

    useImperativeHandle(ref, () => ({
      triggerAutoIllustrate,
      insertBlankVisual,
    }));

    // Track left-gutter Napkin-style hover ⚡ button over top-level text blocks
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!editor || !wrapperRef.current) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Ignore hover inside the gutter button itself or inside an infographic card
      if (
        target.closest('[data-gutter-spark]') ||
        target.closest('[data-node-view-wrapper]')
      ) {
        if (hoverClearTimer.current) {
          window.clearTimeout(hoverClearTimer.current);
          hoverClearTimer.current = null;
        }
        return;
      }

      const proseMirror = wrapperRef.current.querySelector('.ProseMirror');
      if (!proseMirror) return;

      // Walk up to direct child of .ProseMirror
      let blockEl: HTMLElement | null = target;
      while (blockEl && blockEl.parentElement !== proseMirror) {
        blockEl = blockEl.parentElement;
      }

      if (!blockEl || blockEl.hasAttribute('data-node-view-wrapper')) {
        return;
      }

      const text = (blockEl.textContent ?? '').trim();
      if (text.length < 10) {
        setHoveredBlock(null);
        return;
      }

      try {
        const posAtDom = editor.view.posAtDOM(blockEl, 0);
        const resolved = editor.state.doc.resolve(posAtDom);
        const posAfter =
          resolved.depth >= 1
            ? resolved.after(1)
            : editor.state.doc.content.size;

        const wrapperRect = wrapperRef.current.getBoundingClientRect();
        const blockRect = blockEl.getBoundingClientRect();

        if (hoverClearTimer.current) {
          window.clearTimeout(hoverClearTimer.current);
          hoverClearTimer.current = null;
        }

        setHoveredBlock({
          top: blockRect.top - wrapperRect.top + 4,
          posAfter,
          text,
        });
      } catch {
        // ignore transient DOM mapping issues
      }
    };

    const handleMouseLeave = () => {
      hoverClearTimer.current = window.setTimeout(() => {
        setHoveredBlock(null);
      }, 220);
    };

    if (!editor) return null;

    return (
      <div
        ref={wrapperRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="inkspark-editor relative mx-auto w-full max-w-[880px] px-8 py-8 sm:px-14"
      >
        {/* Signature Napkin AI Left-Gutter ⚡ Spark Button */}
        {hoveredBlock && (
          <button
            type="button"
            data-gutter-spark=""
            onClick={() => {
              void sparkTextAtPosition(hoveredBlock.text, hoveredBlock.posAfter);
              setHoveredBlock(null);
            }}
            style={{ top: `${hoveredBlock.top}px` }}
            title={t.sparkVisual}
            className="absolute left-1.5 sm:left-4 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-indigo-200 bg-white text-indigo-600 shadow-sm transition-all duration-150 hover:scale-110 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
          </button>
        )}

        {/* Floating Selection Bubble Menu */}
        <BubbleMenu
          editor={editor}
          tippyOptions={{ duration: 120, placement: 'top' }}
          shouldShow={({ editor: ed, from, to }) =>
            from !== to && !ed.isActive('infographicBlock')
          }
          className="flex items-center gap-0.5 rounded-xl border border-zinc-800 bg-zinc-900 p-1 text-white shadow-xl"
        >
          <button
            type="button"
            onClick={handleSparkSelection}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-400 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 fill-current text-amber-300" />
            <span>{t.sparkVisual}</span>
          </button>

          <div className="mx-1 h-4 w-px bg-zinc-700" />

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              editor.isActive('bold')
                ? 'bg-zinc-700 text-white'
                : 'text-zinc-300 hover:bg-zinc-800'
            }`}
            title="Bold"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              editor.isActive('italic')
                ? 'bg-zinc-700 text-white'
                : 'text-zinc-300 hover:bg-zinc-800'
            }`}
            title="Italic"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              editor.isActive('heading', { level: 2 })
                ? 'bg-zinc-700 text-white'
                : 'text-zinc-300 hover:bg-zinc-800'
            }`}
            title="Heading 2"
          >
            <Heading2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              editor.isActive('bulletList')
                ? 'bg-zinc-700 text-white'
                : 'text-zinc-300 hover:bg-zinc-800'
            }`}
            title="Bullet List"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`rounded-lg p-1.5 transition cursor-pointer ${
              editor.isActive('blockquote')
                ? 'bg-zinc-700 text-white'
                : 'text-zinc-300 hover:bg-zinc-800'
            }`}
            title="Quote"
          >
            <Quote className="h-3.5 w-3.5" />
          </button>
        </BubbleMenu>

        {/* Main Document Canvas */}
        <EditorContent editor={editor} />

        {/* Subtle Bottom Action Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 pt-4 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>{t.sparkHint}</span>
          </span>
          <button
            type="button"
            onClick={insertBlankVisual}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-600 transition hover:border-indigo-300 hover:text-indigo-600 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.insertVisual}</span>
          </button>
        </div>
      </div>
    );
  },
);
