import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AISettings, InkDocument, Language, ToastItem } from '@/types';
import { createDemoDocuments } from '@/data/demoDocs';

interface AppState {
  language: Language;
  sidebarOpen: boolean;
  settingsOpen: boolean;
  documents: InkDocument[];
  activeDocId: string;
  aiSettings: AISettings;
  toasts: ToastItem[];

  setLanguage: (lang: Language) => void;
  toggleSidebar: () => void;
  setSettingsOpen: (open: boolean) => void;
  setActiveDocId: (id: string) => void;
  createDocument: () => void;
  deleteDocument: (id: string) => void;
  updateDocumentContent: (id: string, content: Record<string, unknown>) => void;
  updateDocumentTitle: (id: string, title: string) => void;
  restoreDemoDocuments: () => void;
  updateAISettings: (partial: Partial<AISettings>) => void;
  addToast: (message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;
}

const initialDemos = createDemoDocuments();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'zh',
      sidebarOpen: true,
      settingsOpen: false,
      documents: initialDemos,
      activeDocId: initialDemos[0].id,
      aiSettings: {
        providerId: 'deepseek',
        apiKey: '',
        baseUrl: 'https://api.deepseek.com/v1',
        model: 'deepseek-chat',
        defaultStyle: 'clean',
        defaultPaletteId: 'mckinsey-indigo',
      },
      toasts: [],

      setLanguage: (language) => set({ language }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
      setActiveDocId: (activeDocId) => set({ activeDocId }),

      createDocument: () => {
        const isZh = get().language === 'zh';
        const id = `doc-${Date.now()}`;
        const title = isZh ? '未命名文档' : 'Untitled Document';
        const now = Date.now();
        const newDoc: InkDocument = {
          id,
          title,
          createdAt: now,
          updatedAt: now,
          content: {
            type: 'doc',
            content: [
              {
                type: 'heading',
                attrs: { level: 1 },
                content: [{ type: 'text', text: title }],
              },
              {
                type: 'paragraph',
              },
            ],
          },
        };
        set((s) => ({
          documents: [newDoc, ...s.documents],
          activeDocId: id,
        }));
      },

      deleteDocument: (id) => {
        const docs = get().documents.filter((d) => d.id !== id);
        if (docs.length === 0) {
          const fresh = createDemoDocuments();
          set({ documents: fresh, activeDocId: fresh[0].id });
          return;
        }
        const activeDocId =
          get().activeDocId === id ? docs[0].id : get().activeDocId;
        set({ documents: docs, activeDocId });
      },

      updateDocumentContent: (id, content) => {
        set((s) => ({
          documents: s.documents.map((doc) =>
            doc.id === id ? { ...doc, content, updatedAt: Date.now() } : doc,
          ),
        }));
      },

      updateDocumentTitle: (id, title) => {
        set((s) => ({
          documents: s.documents.map((doc) =>
            doc.id === id ? { ...doc, title, updatedAt: Date.now() } : doc,
          ),
        }));
      },

      restoreDemoDocuments: () => {
        const demos = createDemoDocuments();
        const existingIds = new Set(demos.map((d) => d.id));
        const userDocs = get().documents.filter((d) => !existingIds.has(d.id));
        set({
          documents: [...demos, ...userDocs],
          activeDocId: demos[0].id,
        });
      },

      updateAISettings: (partial) => {
        set((s) => ({
          aiSettings: { ...s.aiSettings, ...partial },
        }));
      },

      addToast: (message, type = 'info') => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, type }] }));
        setTimeout(() => {
          get().removeToast(id);
        }, 3200);
      },

      removeToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },
    }),
    {
      name: 'inkspark-studio-v2',
      partialize: (state) => ({
        language: state.language,
        documents: state.documents,
        activeDocId: state.activeDocId,
        aiSettings: state.aiSettings,
      }),
    },
  ),
);
