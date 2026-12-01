import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { InfographicNodeView } from '@/components/InfographicNodeView';

export const InfographicExtension = Node.create({
  name: 'infographicBlock',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      id: { default: '' },
      sourceText: { default: '' },
      templateId: { default: 'list-row-horizontal-icon-arrow' },
      category: { default: 'sequence' },
      styleMode: { default: 'clean' },
      paletteId: { default: 'mckinsey-indigo' },
      aspectRatio: { default: 'auto' },
      transparentBg: { default: false },
      customDsl: { default: '' },
      structuredData: {
        default: {
          category: 'list',
          title: '新信息图',
          desc: '',
          items: [
            { label: '要点一', desc: '双击直接编辑文字', icon: 'spark' },
            { label: '要点二', desc: '支持一键切换版式', icon: 'layers' },
            { label: '要点三', desc: '高清导出 PNG / SVG', icon: 'rocket' },
          ],
        },
      },
      history: { default: [] },
      historyIndex: { default: -1 },
      isGenerating: { default: false },
      streamStatus: { default: '' },
      errorMessage: { default: '' },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="infographic-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'infographic-block' }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(InfographicNodeView);
  },
});
