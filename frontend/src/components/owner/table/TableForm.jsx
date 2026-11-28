"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Hash, Layers, Coffee } from "lucide-react";
import { createTable, updateTable } from "@/services/tableService";
import { useToast } from "@/components/Toast";

export default function TableForm({ table, onClose, refresh }) {
    const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tableNumber: table?.tableNumber || "",
    status: table?.status || "AVAILABLE"
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
   try {
      if (table) {
        await updateTable(table._id, formData, token);
        addToast(`Table ${formData.tableNumber} synchronized.`, "success"); // Update Toast
      } else {
        await createTable({ tableNumber: formData.tableNumber }, token);
        addToast(`Table ${formData.tableNumber} registered to floor.`, "success"); // Create Toast
      }
      refresh();
      onClose();
    } catch (err) {
      addToast(err.message || "Operation failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-foreground/30 backdrop-blur-md" />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} 
        className="bg-card border border-border w-full max-w-md z-10 rounded-[3rem] p-10 shadow-2xl overflow-hidden relative"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10 blur-3xl" />
        
        <div className="flex justify-between items-start mb-10 relative z-10">
          <div className="space-y-1">
            <h2 className="text-3xl font-display font-black text-foreground tracking-tighter italic">{table ? 'Update' : 'Register'} Table</h2>
            {/* <p className="text-[10px] text-text-muted font-black uppercase tracking-[0.4em]">Infrastructure Set</p> */}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-background rounded-full text-text-muted transition-all"><X size={24}/></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-primary uppercase tracking-[0.3em] ml-1">Table Name</label>
            <div className="relative">
              <Hash size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-secondary" />
              <input 
                type="number" required
                value={formData.tableNumber}
                onChange={(e) => setFormData({...formData, tableNumber: e.target.value})}
                className="w-full bg-background border border-border rounded-2xl py-5 pl-14 pr-6 text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-display font-black text-3xl"
                placeholder="01"
              />
            </div>
          </div>

          {table && (
            <div className="space-y-4">
              <label className="text-[10px] font-black text-primary uppercase tracking-[0.3em] ml-1">Occupancy Status</label>
              <div className="grid grid-cols-2 gap-4">
                {["AVAILABLE", "OCCUPIED"].map((s) => (
                  <button
                    key={s} type="button"
                    onClick={() => setFormData({...formData, status: s})}
                    className={`py-4 rounded-2xl border text-[10px] font-black tracking-[0.2em] transition-all ${formData.status === s ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' : 'bg-background border-border text-text-muted hover:border-primary/40'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            className="btn-primary w-full h-16 shadow-lg shadow-primary/20 text-sm uppercase tracking-widest font-black"
          >
            {loading ? <Loader2 className="animate-spin" size={24} /> : (table ? "Update Table" : "Create Table")}
          </button>
        </form>
      </motion.div>
    </div>
  );
}