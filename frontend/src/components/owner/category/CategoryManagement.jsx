"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Layers,
  Edit3,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getCategories, deleteCategory } from "@/services/categoryServices";
import CategoryForm from "./CategoryForm";
import { useToast } from "@/components/Toast";

export default function CategoryManagement() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await getCategories(token);
      setCategories(response.data);
    } catch (err) {
      addToast(err, "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to retire this category?")) {
      try {
        const token = localStorage.getItem("token");
        await deleteCategory(id, token);
        addToast("Category deleted successfully.", "success");
        fetchCategories();
      } catch (err) {
        addToast(err, "error");
      }
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Compact Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
              Categories
            </h1>
            <span className="text-[11px] font-semibold bg-card border border-border text-text-muted px-2.5 py-0.5 rounded-full">
              {categories.length}
            </span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Organize your menu items into structured collections.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchCategories}
            title="Refresh"
            className="w-10 h-10 bg-card border border-border rounded-xl text-text-muted hover:text-primary hover:border-primary/40 transition-all flex items-center justify-center cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setShowForm(true);
            }}
            className="btn-primary h-10 px-4 text-xs rounded-xl"
          >
            <Plus size={16} />
            <span>Add Category</span>
          </button>
        </div>
      </header>

      {/* Compact Small-Box Grid */}
      <div className="min-h-[320px]">
        {loading && categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="animate-spin text-primary" size={26} />
            <p className="text-xs text-text-muted">Loading categories...</p>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            <AnimatePresence mode="popLayout">
              {categories.map((cat, idx) => (
                <motion.div
                  layout
                  key={cat._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2, delay: idx * 0.02 }}
                  className="glass-card p-4 flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/10">
                      <Layers size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-display font-semibold text-foreground truncate">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-text-muted">Menu group</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setSelectedCategory(cat);
                        setShowForm(true);
                      }}
                      title="Edit Category"
                      className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-primary hover:border-primary/40 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat._id)}
                      title="Delete Category"
                      className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-error hover:border-error/40 hover:bg-error/5 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 bg-card/60 rounded-2xl border border-dashed border-border text-center px-6"
          >
            <div className="w-12 h-12 bg-background rounded-2xl flex items-center justify-center text-text-muted border border-border mb-3">
              <Layers size={22} />
            </div>
            <h2 className="text-base font-display font-semibold text-foreground">
              No categories yet
            </h2>
            <p className="text-xs text-text-muted mt-1 max-w-xs">
              Create categories to group your beverages, snacks, and meals.
            </p>
            <button
              onClick={() => {
                setSelectedCategory(null);
                setShowForm(true);
              }}
              className="mt-5 btn-primary h-10 px-5 text-xs rounded-xl"
            >
              <Plus size={15} />
              <span>Create First Category</span>
            </button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <CategoryForm
            category={selectedCategory}
            onClose={() => setShowForm(false)}
            refresh={fetchCategories}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
