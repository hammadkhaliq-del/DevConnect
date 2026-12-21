import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import Button from "../common/Button";

function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title = "Confirm action",
    message = "Are you sure you want to continue?",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "danger",
    loading = false,
}) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={loading ? undefined : onClose}
            size="sm"
        >
            <div className="text-center">
                <div
                    className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                        variant === "danger"
                            ? "border-rose-500/25 bg-rose-500/10 text-rose-400"
                            : "border-blue-500/25 bg-blue-500/10 text-blue-400"
                    }`}
                >
                    <AlertTriangle size={21} />
                </div>

                <h3 className="font-display text-lg font-semibold text-white">
                    {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {message}
                </p>

                <div className="mt-6 flex items-center gap-2.5">
                    <Button
                        variant="secondary"
                        disabled={loading}
                        onClick={onClose}
                        className="flex-1"
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        variant={variant === "danger" ? "danger" : "primary"}
                        disabled={loading}
                        onClick={onConfirm}
                        className="flex-1"
                    >
                        {loading ? "Working..." : confirmLabel}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

export default ConfirmModal;
