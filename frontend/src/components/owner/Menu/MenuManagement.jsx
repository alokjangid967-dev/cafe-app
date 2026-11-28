"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  IndianRupee,
  Image as ImageIcon,
  Loader2,
  Layers,
  Clock,
} from "lucide-react";
import { getMenuItems, deleteMenuItem } from "@/services/menuItemService";
import MenuForm from "./MenuForm";
import MenuItemDetail from "./MenuItemDetail";
import { useToast } from "@/components/Toast";

export default function MenuManagement() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await getMenuItems(token);
      setItems(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this menu item?")) {
      try {
        const token = localStorage.getItem("token");
        await deleteMenuItem(id, token);
        addToast("Item removed from menu.", "success");
        fetchItems();
      } catch (err) {
        addToast("Failed to delete item.", "error");
      }
    }
  };

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5 pb-8">
      {/* Compact Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
              Menu Items
            </h1>
            <span className="text-[11px] font-semibold bg-card border border-border text-text-muted px-2.5 py-0.5 rounded-full">
              {items.length}
            </span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Create, customize, and manage dishes on your digital menu.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative group w-full sm:w-64">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
              size={15}
            />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-card border border-border rounded-xl pl-9 pr-3.5 text-xs text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
            />
          </div>
          <button
            onClick={() => {
              setSelectedItem(null);
              setShowForm(true);
            }}
            className="btn-primary h-10 px-4 text-xs rounded-xl shrink-0"
          >
            <Plus size={16} />
            <span>New Item</span>
          </button>
        </div>
      </header>

      {/* Grid */}
      <div className="min-h-[360px] relative">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 gap-3"
            >
              <Loader2 className="animate-spin text-primary" size={28} />
              <p className="text-xs font-medium text-text-muted">Loading menu...</p>
            </motion.div>
          ) : filteredItems.length > 0 ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {filteredItems.map((item, idx) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.025, 0.25) }}
                  className="group glass-card overflow-hidden flex flex-col h-full"
                >
                  {/* Image Box */}
                  <div className="relative h-40 w-full bg-background overflow-hidden">
                    <img
                      src={item.images?.[0] || "/placeholder-food.jpg"}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Availability Pill */}
                    <div className="absolute top-2.5 left-2.5">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border backdrop-blur-md ${
                          item.isAvailable
                            ? "bg-card/90 border-success/30 text-success"
                            : "bg-card/90 border-error/30 text-error"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>
                    {/* Veg / Non-Veg Dot */}
                    <div
                      className={`absolute top-2.5 right-2.5 w-5 h-5 border-[1.5px] rounded-md flex items-center justify-center bg-white/95 shadow-xs ${
                        item.isVeg ? "border-green-600" : "border-red-600"
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${
                          item.isVeg ? "bg-green-600" : "bg-red-600"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Content Box */}
                  <div className="p-4 flex-1 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary bg-primary/8 px-2 py-0.5 rounded-md truncate">
                        <Layers size={10} />
                        {item.categoryId?.name || "Uncategorized"}
                      </span>
                      {item.preparationTime > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-text-muted shrink-0">
                          <Clock size={10} /> {item.preparationTime}m
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display font-semibold text-foreground text-sm leading-snug truncate">
                        {item.name}
                      </h3>
                      <p className="text-text-muted text-xs line-clamp-2 mt-0.5 leading-relaxed">
                        {item.description || "No description provided."}
                      </p>
                    </div>

                    {item.customizations && item.customizations.length > 0 && (
                      <span className="self-start text-[10px] font-medium text-text-muted bg-background border border-border px-2 py-0.5 rounded-md">
                        {item.customizations.length} customization{" "}
                        {item.customizations.length === 1 ? "group" : "groups"}
                      </span>
                    )}

                    {/* Bottom Price & Action Bar */}
                    <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-2">
                      <div className="flex items-center text-primary font-display font-bold text-base">
                        <IndianRupee size={13} strokeWidth={2.5} />
                        <span>{item.price}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <ActionIcon
                          icon={<Eye size={14} />}
                          onClick={() => setViewItem(item)}
                          title="View Details"
                        />
                        <ActionIcon
                          icon={<Edit2 size={14} />}
                          onClick={() => {
                            setSelectedItem(item);
                            setShowForm(true);
                          }}
                          title="Edit"
                        />
                        <ActionIcon
                          icon={<Trash2 size={14} />}
                          onClick={() => handleDelete(item._id)}
                          danger
                          title="Delete"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 bg-card/60 rounded-2xl border border-dashed border-border text-center px-6"
            >
              <div className="w-12 h-12 bg-background border border-border rounded-2xl flex items-center justify-center text-text-muted mb-3">
                <ImageIcon size={22} />
              </div>
              <h2 className="text-base font-display font-semibold text-foreground">
                No menu items found
              </h2>
              <p className="text-xs text-text-muted mt-1">
                {searchQuery
                  ? "Try a different search keyword."
                  : "Add your first dish to start building your digital menu."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showForm && (
          <MenuForm
            item={selectedItem}
            onClose={() => setShowForm(false)}
            refresh={fetchItems}
          />
        )}
        {viewItem && (
          <MenuItemDetail item={viewItem} onClose={() => setViewItem(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionIcon({ icon, onClick, danger, title }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center transition-colors cursor-pointer ${
        danger
          ? "text-text-muted hover:bg-error/10 hover:text-error hover:border-error/30"
          : "text-text-muted hover:bg-primary/10 hover:text-primary hover:border-primary/30"
      }`}
    >
      {icon}
    </button>
  );
}
