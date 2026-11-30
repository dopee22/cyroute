import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg border border-slate-800 text-sm"
    >
      {toast.type === 'success' ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
      ) : (
        <Info className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
      )}
      <span>{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Bildirimi kapat"
        className="ml-1 p-1 text-slate-400 hover:text-white rounded"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
