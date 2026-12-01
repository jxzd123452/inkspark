import { useRef, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import {
  TipTapEditor,
  type TipTapEditorHandle,
} from '@/components/TipTapEditor';
import { SettingsModal } from '@/components/SettingsModal';
import { ToastContainer } from '@/components/ToastContainer';
import { useAppStore } from '@/store/useAppStore';

export function App() {
  const documents = useAppStore((s) => s.documents);
  const activeDocId = useAppStore((s) => s.activeDocId);
  const editorRef = useRef<TipTapEditorHandle>(null);
  const [isAutoIllustrating, setIsAutoIllustrating] = useState(false);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? documents[0];

  const handleAutoIllustrate = async () => {
    if (!editorRef.current || isAutoIllustrating) return;
    setIsAutoIllustrating(true);
    try {
      await editorRef.current.triggerAutoIllustrate();
    } finally {
      setIsAutoIllustrating(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FBFBFA] text-zinc-900">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          isAutoIllustrating={isAutoIllustrating}
          onAutoIllustrate={handleAutoIllustrate}
        />

        <main className="flex-1 overflow-y-auto">
          {activeDoc && (
            <TipTapEditor key={activeDoc.id} ref={editorRef} doc={activeDoc} />
          )}
        </main>
      </div>

      <SettingsModal />
      <ToastContainer />
    </div>
  );
}

export default App;
