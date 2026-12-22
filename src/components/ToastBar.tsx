import { X } from 'lucide-react';
import { useBlog } from '../context/BlogContext';

export function ToastBar() {
  const { toasts, dismissToast } = useBlog();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((toast) => {
        const toneBorder =
          toast.tone === 'success'
            ? 'border-[#14532D]/40'
            : toast.tone === 'error'
              ? 'border-[#991B1B]/40'
              : 'border-[#C9C0B0]';
        const label =
          toast.tone === 'success'
            ? 'Done'
            : toast.tone === 'error'
              ? 'Error'
              : 'Note';
        return (
          <div
            key={toast.id}
            role="status"
            className={`bg-[#1C1917] text-[#FBF9F5] border ${toneBorder} px-4 py-3 flex items-start justify-between gap-3 text-sm`}
          >
            <div>
              <span className="font-mono text-[11px] text-[#D6CEBE] mr-2">
                {label} ·
              </span>
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#D6CEBE] hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
