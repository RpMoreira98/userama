import { Check, X } from 'lucide-react';
import { useCart } from '../hooks/useCart.ts';

export function Toast() {
  const { toastMessage, dismissToast, openDrawer } = useCart();

  if (!toastMessage) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-40 max-w-sm bg-userama-bg-dark text-userama-text border border-userama-bg-soft/30 rounded-lg shadow-xl px-4 py-3 flex items-center gap-3"
    >
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-userama-surface text-userama-ink shrink-0">
        <Check size={14} aria-hidden="true" />
      </span>
      <p className="text-xs sm:text-sm font-medium leading-snug flex-1">
        {toastMessage}
      </p>
      <button
        type="button"
        onClick={() => {
          dismissToast();
          openDrawer();
        }}
        className="min-h-[44px] px-2 text-xs font-semibold underline underline-offset-4 text-userama-text hover:text-white whitespace-nowrap shrink-0"
      >
        Ver sacola
      </button>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Fechar aviso"
        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 text-userama-text/80 hover:text-userama-text"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
