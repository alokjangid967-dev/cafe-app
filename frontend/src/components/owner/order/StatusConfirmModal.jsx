"use client";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

export default function StatusConfirmModal({
  orderId,
  nextStatus,
  onConfirm,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/25 backdrop-blur-xs"
      />

      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="bg-card border border-border w-full max-w-xs z-10 rounded-2xl p-5 shadow-xl relative space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-display font-bold text-foreground">
              Update Order Status
            </h3>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Mark order{" "}
              <span className="font-mono font-semibold text-foreground">
                #{orderId?.slice(-6).toUpperCase()}
              </span>{" "}
              as <span className="font-semibold text-primary">{nextStatus}</span>?
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 bg-background border border-border rounded-lg text-text-muted flex items-center justify-center hover:text-foreground cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 h-10 bg-background border border-border text-text-muted text-xs font-semibold rounded-xl hover:text-foreground transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-10 btn-primary text-xs rounded-xl"
          >
            <Check size={14} />
            <span>Confirm</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
