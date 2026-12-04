import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useCampus();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const style =
          toast.type === 'success'
            ? {
                box: 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-success text-light-on-surface dark:text-dark-on-surface',
                icon: <CheckCircle2 className="w-5 h-5 text-success shrink-0" />,
              }
            : toast.type === 'error'
            ? {
                box: 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-error dark:border-dark-error text-light-on-surface dark:text-dark-on-surface',
                icon: <AlertCircle className="w-5 h-5 text-light-error dark:text-dark-error shrink-0" />,
              }
            : toast.type === 'warning'
            ? {
                box: 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-warning text-light-on-surface dark:text-dark-on-surface',
                icon: <AlertTriangle className="w-5 h-5 text-warning shrink-0" />,
              }
            : {
                box: 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface',
                icon: <Info className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />,
              };

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto border rounded-md p-3.5 shadow-md flex items-start gap-3 ${style.box}`}
          >
            {style.icon}
            <div className="flex-1 min-w-0">
              <p className="font-label text-label-md">{toast.title}</p>
              {toast.message && (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-light-outline hover:text-light-on-surface dark:hover:text-dark-on-surface p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
