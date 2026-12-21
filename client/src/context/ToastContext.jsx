import { useCallback, useContext, useMemo, useState } from "react";
import Toast from "../components/common/Toast";
import { ToastContext } from "./contexts";

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const showToast = useCallback(
        (message, options = {}) => {
            const { type = "success", title = "", duration = 3500 } =
                typeof options === "string" ? { type: options } : options;
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

            setToasts((prev) => [...prev, { id, message, type, title }]);

            if (duration > 0) {
                setTimeout(() => {
                    setToasts((prev) => prev.filter((item) => item.id !== id));
                }, duration);
            }
        },
        []
    );

    const value = useMemo(
        () => ({ showToast, dismissToast }),
        [showToast, dismissToast]
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <Toast toasts={toasts} onDismiss={dismissToast} />
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}
