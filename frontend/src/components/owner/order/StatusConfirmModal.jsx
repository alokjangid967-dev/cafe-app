"use client";
import { motion } from "framer-motion";
import { X } from "lucide-react";

export default function StatusConfirmModal({ orderId, nextStatus, onConfirm, onClose }) {
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Subtle Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose} 
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" 
      />

      <motion.div 
        initial={{ scale: 0.98, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.98, opacity: 0 }}
        className="bg-card border border-border w-full max-w-sm z-10 rounded-[2rem] p-8 shadow-xl relative"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-xl font-display font-black text-foreground tracking-tight italic uppercase">
              Update Status
            </h3>
            <p className="text-xs text-text-muted font-medium italic">
              Mark order <span className="font-black text-primary">#{orderId}</span> as <span className="font-black text-secondary">{nextStatus}</span>?
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <button 
              onClick={onConfirm}
              className="w-full h-14 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/10 active:scale-[0.98] transition-all"
            >
              Confirm {nextStatus}
            </button>
            <button 
              onClick={onClose} 
              className="w-full h-14 bg-transparent text-text-muted text-[10px] font-black uppercase tracking-widest hover:text-foreground transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}