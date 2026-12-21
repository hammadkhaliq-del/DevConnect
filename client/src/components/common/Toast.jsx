import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const STYLES = {
    success: {
        border: "border-emerald-500/25 bg-[#0F1219]",
        icon: CheckCircle2,
        iconColor: "text-emerald-400",
    },
    error: {
        border: "border-rose-500/25 bg-[#0F1219]",
        icon: AlertCircle,
        iconColor: "text-rose-400",
    },
    info: {
        border: "border-blue-500/25 bg-[#0F1219]",
        icon: Info,
        iconColor: "text-blue-400",
    },
};

function Toast({ toasts, onDismiss }) {
    if (!toasts.length) return null;

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
        >
            {toasts.map((toast) => {
                const config = STYLES[toast.type] || STYLES.success;
                const Icon = config.icon;

                return (
                    <div
                        key={toast.id}
                        className={`animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] transition ${config.border}`}
                    >
                        <Icon
                            size={17}
                            className={`mt-0.5 shrink-0 ${config.iconColor}`}
                        />
                        <div className="min-w-0 flex-1">
                            {toast.title && (
                                <p className="text-sm font-semibold text-zinc-100">
                                    {toast.title}
                                </p>
                            )}
                            <p className="text-sm text-zinc-300">
                                {toast.message}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onDismiss(toast.id)}
                            aria-label="Dismiss notification"
                            className="rounded-md p-0.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
                        >
                            <X size={14} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

export default Toast;
