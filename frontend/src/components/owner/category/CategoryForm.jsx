"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Layers, Check } from "lucide-react";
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
        addToast("Category updated successfully.", "success");
      } else {
        await createCategory({ name: name.trim() }, token);
        addToast("New category created.", "success");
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/25 backdrop-blur-xs"
      />
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 10 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="bg-card border border-border w-full max-w-sm z-10 rounded-2xl p-6 shadow-xl relative"
      >
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Layers size={17} />
            </div>
            <div>
              <h2 className="text-base font-display font-bold text-foreground">
                {category ? "Update Category" : "New Category"}
              </h2>
              <p className="text-[11px] text-text-muted">Organize menu items</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-background hover:bg-card-soft border border-border rounded-lg text-text-muted flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground block">
              Category Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 bg-background border border-border rounded-xl px-3.5 text-sm font-medium text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-primary/10 transition-all"
              placeholder="e.g. Beverages, Pastries..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full h-11 text-xs rounded-xl"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                <Check size={15} />
                <span>{category ? "Save Changes" : "Create Category"}</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
