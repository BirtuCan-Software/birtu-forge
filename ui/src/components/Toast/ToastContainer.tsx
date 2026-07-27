import { FC } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X, Loader2 } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";

export const ToastContainer: FC = () => {
  const { toasts, removeToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-md w-full px-4">
      {toasts.map((toast) => {
        let icon = <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" />;
        let borderColor = "border-[var(--status-success)]/40";

        if (toast.type === "error") {
          icon = <AlertCircle className="h-5 w-5 text-[var(--status-danger)]" />;
          borderColor = "border-[var(--status-danger)]/40";
        } else if (toast.type === "warning") {
          icon = <AlertTriangle className="h-5 w-5 text-[var(--status-warning)]" />;
          borderColor = "border-[var(--status-warning)]/40";
        } else if (toast.type === "info") {
          icon = <Info className="h-5 w-5 text-[var(--status-progress)]" />;
          borderColor = "border-[var(--status-progress)]/40";
        } else if (toast.type === "loading") {
          icon = <Loader2 className="h-5 w-5 animate-spin text-[var(--tangelo-500)]" />;
          borderColor = "border-[var(--tangelo-500)]/40";
        }

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-xl border bg-[var(--surface-2)] p-4 shadow-xl transition-all ${borderColor}`}
            role="status"
          >
            <div className="mt-0.5 shrink-0">{icon}</div>
            <div className="flex-1 text-sm text-[var(--text-primary)] font-medium">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors p-0.5"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
