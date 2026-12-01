import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className="flex max-w-sm cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          {toast.type === 'error' && (
            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          {toast.type === 'info' && (
            <Info className="h-4 w-4 shrink-0 text-sky-400" />
          )}
          <span className="leading-snug">{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
