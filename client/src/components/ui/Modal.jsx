import { useEffect } from "react";
import { X } from "lucide-react";

function Modal({ isOpen, onClose, title, subtitle, children, size = "md" }) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = originalOverflow;
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const sizes = {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl",
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
        >
            <div
                className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-sm"
                onClick={onClose}
            />

            <div
                className={`animate-modal-panel relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0F1117] shadow-[0_24px_80px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.06)] ${
                    sizes[size] || sizes.md
                }`}
            >
                {(title || subtitle) && (
                    <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
                        <div>
                            {title && (
                                <h2
                                    id="modal-title"
                                    className="font-display text-lg font-semibold text-white"
                                >
                                    {title}
                                </h2>
                            )}
                            {subtitle && (
                                <p className="mt-1 text-sm text-zinc-400">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close modal"
                            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}

                <div className="overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </div>
    );
}

export default Modal;
