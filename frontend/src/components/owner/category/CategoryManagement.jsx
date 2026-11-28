"use client";
import {useState, useEffect} from "react";
import {motion, AnimatePresence} from "framer-motion";
import {
  Plus,
  Layers,
  Search,
  Edit3,
  Trash2,
  Sparkles,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {getCategories, deleteCategory} from "@/services/categoryServices";
import CategoryForm from "./CategoryForm";
import {useToast} from "@/components/Toast";

export default function CategoryManagement() {
  const {addToast} = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const fetchCategories = async () => {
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
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to retire this category?")) {
      try {
        const token = localStorage.getItem("token");
        await deleteCategory(id, token);
        addToast("Category archived successfully.", "success");
        fetchCategories();
      } catch (err) {
        addToast(err, "error");
      }
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Artisanal Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Layers size={16} />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">
              Menu Architecture
            </span>
          </div>
          <h1 className="text-4xl font-display font-black text-foreground tracking-tighter italic">
            Category Management
          </h1>
          <p className="text-text-muted text-sm italic">
            Organize your menu items into well-structured categories.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={fetchCategories}
            className="p-4 bg-card border border-border rounded-2xl text-text-muted hover:text-primary transition-all shadow-sm"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setShowForm(true);
            }}
            className="btn-primary h-14 px-8 shadow-xl shadow-primary/20 flex items-center gap-3"
          >
            <Plus size={20} />{" "}
            <span className="text-xs uppercase font-black tracking-widest">
              Add Category
            </span>
          </button>
        </div>
      </header>

      {/* Boutique Category Grid */}
      <div className="min-h-[400px]">
        {categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {categories.map((cat) => (
                <motion.div
                  layout
                  key={cat._id}
                  initial={{opacity: 0, scale: 0.9}}
                  animate={{opacity: 1, scale: 1}}
                  exit={{opacity: 0, scale: 0.9}}
                  className="glass-card group p-8 border-border hover:border-primary/40 transition-all flex flex-col items-center text-center relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <Sparkles size={40} />
                  </div>
                  <div className="w-16 h-16 rounded-[1.5rem] bg-primary/5 flex items-center justify-center text-primary mb-6 border border-primary/10">
                    <Layers size={28} />
                  </div>
                  <h3 className="text-xl font-display font-black text-foreground tracking-tight italic mb-2 uppercase">
                    {cat.name}
                  </h3>
                  {/* <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-8">Bespoke Collection</p> */}

                  <div className="flex gap-3 pt-6 border-t border-border w-full justify-center">
                    <button
                      onClick={() => {
                        setSelectedCategory(cat);
                        setShowForm(true);
                      }}
                      className="p-3 bg-background border border-border rounded-xl text-primary hover:bg-primary hover:text-white transition-all"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat._id)}
                      className="p-3 bg-background border border-border rounded-xl text-error hover:bg-error hover:text-white transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          /* 🎨 Premium Empty State - Matches Management Architecture */
          <motion.div
            initial={{opacity: 0, y: 15}}
            animate={{opacity: 1, y: 0}}
            className="flex flex-col items-center justify-center py-32 bg-card/30 rounded-[3.5rem] border border-dashed border-border text-center px-6"
          >
            <div className="w-20 h-20 bg-background rounded-[2.5rem] flex items-center justify-center text-border border border-border shadow-inner mb-6 transition-all duration-700 hover:rotate-12 group">
              <Layers
                size={40}
                strokeWidth={1}
                className="group-hover:text-primary transition-colors"
              />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-black text-foreground uppercase tracking-tight italic">
                No Categories available
              </h2>
              <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] italic max-w-xs leading-loose">
                Define your categories to organize your items.
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedCategory(null);
                setShowForm(true);
              }}
              className="mt-10 btn-primary h-14 px-10 shadow-xl shadow-primary/20 flex items-center gap-3 transition-transform active:scale-95"
            >
              <Plus size={20} />{" "}
              <span className="text-xs uppercase font-black tracking-widest">
                Create First Category
              </span>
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
