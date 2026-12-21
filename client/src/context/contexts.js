import { createContext } from "react";

// Dedicated pure module so Vite Fast Refresh never recreates context instances
// when Toast.jsx, AuthContext.jsx, or consumer components hot-reload.
export const ToastContext = createContext(null);
export const AuthContext = createContext(null);
