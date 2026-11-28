"use client";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";
import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const getStatusStyles = (type) => {
    switch (type) {
      case "success":
        return "bg-[#2A9D8F]/10 border-[#2A9D8F]/20 text-[#2A9D8F]";
      case "error":
        return "bg-[#E63946]/10 border-[#E63946]/20 text-[#E63946]";
      case "warning":
        return "bg-[#F4A261]/10 border-[#F4A261]/20 text-[#F4A261]";
      case "info":
        return "bg-[#457B9D]/10 border-[#457B9D]/20 text-[#457B9D]";
      default:
        return "bg-card border-border text-foreground";
    }
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Container: Top-center on mobile, Top-right on desktop */}
      <div className="fixed top-0 left-0 right-0 md:top-6 md:right-6 md:left-auto z-[9999] flex flex-col items-center md:items-end gap-3 p-4 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              // Entrance animation: Slide from right and drop slightly from top
              initial={{ opacity: 0, x: 50, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 20, scale: 0.95, transition: { duration: 0.2 } }}
              className={`
                pointer-events-auto
                flex items-center gap-3 px-5 py-4 
                rounded-2xl shadow-xl border backdrop-blur-md 
                w-full max-w-[95vw] md:w-auto md:min-w-[320px] md:max-w-md
                ${getStatusStyles(toast.type)}
              `}
            >
              <div className="shrink-0">
                {toast.type === "success" && <CheckCircle size={22} />}
                {toast.type === "error" && <AlertCircle size={22} />}
                {toast.type === "info" && <Info size={22} />}
                {toast.type === "warning" && <AlertCircle size={22} />}
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold leading-tight tracking-tight">
                  {toast.message}
                </p>
              </div>

              <button 
                onClick={() => removeToast(toast.id)} 
                className="shrink-0 p-1 hover:bg-black/5 rounded-full transition-colors"
              >
                <X size={18} />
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