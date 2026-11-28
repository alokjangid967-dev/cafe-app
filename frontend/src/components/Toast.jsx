"use client";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";
import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2, 11);
    const text = typeof message === "string" ? message : message?.message || "Notification";
    setToasts((prev) => [...prev, { id, message: text, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3800);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const getStatusStyles = (type) => {
    switch (type) {
      case "success":
        return "bg-card border-success/30 text-foreground";
      case "error":
        return "bg-card border-error/30 text-foreground";
      case "warning":
        return "bg-card border-warning/30 text-foreground";
      case "info":
        return "bg-card border-info/30 text-foreground";
      default:
        return "bg-card border-border text-foreground";
    }
  };

  const getIconBox = (type) => {
    switch (type) {
      case "success":
        return "bg-success/10 text-success border-success/20";
      case "error":
        return "bg-error/10 text-error border-error/20";
      case "warning":
        return "bg-warning/15 text-warning border-warning/25";
      case "info":
        return "bg-info/10 text-info border-info/20";
      default:
        return "bg-card-soft text-primary border-border";
    }
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed top-3 left-0 right-0 md:top-5 md:right-5 md:left-auto z-[9999] flex flex-col items-center md:items-end gap-2 px-4 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`pointer-events-auto flex items-center gap-3 px-3.5 py-2.5 rounded-xl shadow-lg shadow-foreground/5 border backdrop-blur-md w-full max-w-sm ${getStatusStyles(toast.type)}`}
            >
              <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${getIconBox(toast.type)}`}>
                {toast.type === "success" && <CheckCircle size={15} />}
                {toast.type === "error" && <AlertCircle size={15} />}
                {toast.type === "info" && <Info size={15} />}
                {toast.type === "warning" && <AlertCircle size={15} />}
              </div>

              <p className="flex-1 text-xs font-medium leading-snug text-foreground">
                {toast.message}
              </p>

              <button
                onClick={() => removeToast(toast.id)}
                className="shrink-0 p-1 text-text-muted hover:text-foreground hover:bg-card-soft rounded-lg transition-colors"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
};
