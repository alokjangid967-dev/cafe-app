"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Layers, Sparkles } from "lucide-react";
import { createCategory, updateCategory } from "@/services/categoryServices";
import { useToast } from "@/components/Toast";

export default function CategoryForm({ category, onClose, refresh }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(category?.name || "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (category) {
        await updateCategory(category._id, { name: name.trim() }, token);
        addToast("Collection refined successfully.", "success");
      } else {
        await createCategory({ name: name.trim() }, token);
        addToast("New collection registered.", "success");
      }
      refresh();
      onClose();
    } catch (err) {
      addToast(err, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-foreground/20 backdrop-blur-md" />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="bg-card border border-border w-full max-w-md z-10 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10 blur-3xl" />
        
        <div className="flex justify-between items-start mb-10 relative z-10">
          <div className="space-y-1">
            <h2 className="text-3xl font-display font-black text-foreground tracking-tighter italic leading-none">{category ? 'Update' : 'Create'} Category</h2>
            {/* <p className="text-[10px] text-text-muted font-black uppercase tracking-[0.4em]">New Category</p> */}
          </div>
          <button onClick={onClose} className="p-3 bg-background hover:bg-card border border-border rounded-full text-text-muted transition-all"><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          <div className="space-y-3 group">
            <label className="text-[10px] font-black text-primary uppercase tracking-[0.3em] ml-1 group-focus-within:text-secondary transition-colors">Category Name</label>
            <div className="relative">
              <Layers size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-primary/40 group-focus-within:text-primary transition-all" />
              <input 
                type="text" required minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-background border border-border rounded-2xl py-5 pl-14 pr-6 text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all font-display font-black text-2xl tracking-tight italic"
                placeholder="Bevrages..."
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="btn-primary w-full h-16 shadow-xl shadow-primary/20 text-sm uppercase tracking-widest font-black flex items-center justify-center gap-3 transition-transform active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={24} /> : (
              <>
                <span>{category ? "Update Category" : "Create Category"}</span>
                <Sparkles size={18} />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}