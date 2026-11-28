"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Upload,
  Loader2,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Settings2,
  UtensilsCrossed,
  Check,
} from "lucide-react";
import { createMenuItem, updateMenuItem } from "@/services/menuItemService";
import { useToast } from "@/components/Toast";
import { getCategories } from "@/services/categoryServices";

export default function MenuForm({ item, onClose, refresh }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const [remainingImages, setRemainingImages] = useState(item?.images || []);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showCustomizations, setShowCustomizations] = useState(
    item?.customizations?.length > 0 || false
  );
  const [formData, setFormData] = useState({
    name: item?.name || "",
    description: item?.description || "",
    price: item?.price || "",
    categoryId: item?.categoryId?._id || item?.categoryId || "",
    isAvailable: item?.isAvailable ?? true,
    isVeg: item?.isVeg ?? true,
    preparationTime: item?.preparationTime || "",
  });

  const [customizations, setCustomizations] = useState(
    item?.customizations?.map((g) => ({
      ...g,
      options: g.options.map((o) => ({ ...o })),
    })) || []
  );

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await getCategories(token);
        setCategories(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + remainingImages.length + newFiles.length > 5) {
      addToast("Maximum 5 images allowed.", "warning");
      return;
    }
    setNewFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeNewImage = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setRemainingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const addGroup = () => {
    setCustomizations((prev) => [
      ...prev,
      {
        groupName: "",
        type: "SINGLE",
        required: false,
        minSelect: 0,
        maxSelect: 1,
        options: [{ name: "", extraPrice: 0, isDefault: false }],
      },
    ]);
  };

  const removeGroup = (gi) => {
    setCustomizations((prev) => prev.filter((_, i) => i !== gi));
  };

  const updateGroup = (gi, field, value) => {
    setCustomizations((prev) =>
      prev.map((g, i) => (i === gi ? { ...g, [field]: value } : g))
    );
  };

  const addOption = (gi) => {
    setCustomizations((prev) =>
      prev.map((g, i) =>
        i === gi
          ? {
              ...g,
              options: [...g.options, { name: "", extraPrice: 0, isDefault: false }],
            }
          : g
      )
    );
  };

  const removeOption = (gi, oi) => {
    setCustomizations((prev) =>
      prev.map((g, i) =>
        i === gi ? { ...g, options: g.options.filter((_, j) => j !== oi) } : g
      )
    );
  };

  const updateOption = (gi, oi, field, value) => {
    setCustomizations((prev) =>
      prev.map((g, i) =>
        i === gi
          ? {
              ...g,
              options: g.options.map((o, j) =>
                j === oi ? { ...o, [field]: value } : o
              ),
            }
          : g
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    data.append("name", formData.name.trim());
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("categoryId", formData.categoryId);
    data.append("isAvailable", formData.isAvailable);
    data.append("isVeg", formData.isVeg);
    data.append("preparationTime", formData.preparationTime || 0);
    remainingImages.forEach((url) => data.append("remainingImages", url));
    newFiles.forEach((file) => data.append("images", file));

    const validCustomizations = customizations
      .filter((g) => g.groupName.trim() && g.options.some((o) => o.name.trim()))
      .map((g) => ({
        ...g,
        groupName: g.groupName.trim(),
        options: g.options
          .filter((o) => o.name.trim())
          .map((o) => ({
            ...o,
            name: o.name.trim(),
            extraPrice: Number(o.extraPrice) || 0,
          })),
      }));
    data.append("customizations", JSON.stringify(validCustomizations));

    try {
      const token = localStorage.getItem("token");
      if (item) {
        await updateMenuItem(item._id, data, token);
        addToast("Menu item updated successfully.", "success");
      } else {
        await createMenuItem(data, token);
        addToast("New menu item created.", "success");
      }
      refresh();
      onClose();
    } catch (err) {
      addToast(err.message || "Failed to save menu item.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
        className="bg-card border border-border w-full max-w-lg z-10 rounded-2xl shadow-xl flex flex-col overflow-hidden max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex justify-between items-center bg-card">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <UtensilsCrossed size={17} />
            </div>
            <div>
              <h2 className="text-base font-display font-bold text-foreground">
                {item ? "Update Menu Item" : "Add Menu Item"}
              </h2>
              <p className="text-[11px] text-text-muted">Dish details & pricing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 text-text-muted hover:text-foreground bg-background border border-border rounded-lg flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          {/* Images Box */}
          <div className="bg-background border border-border rounded-xl p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-foreground">
              Photos ({remainingImages.length + newFiles.length}/5)
            </p>
            <div className="grid grid-cols-5 gap-2.5">
              {remainingImages.map((src, i) => (
                <div
                  key={`old-${i}`}
                  className="group relative aspect-square rounded-xl bg-card border border-border overflow-hidden"
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(i)}
                    className="absolute inset-0 flex items-center justify-center bg-error/85 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Trash2 size={14} className="text-white" />
                  </button>
                </div>
              ))}
              {previews.map((src, i) => (
                <div
                  key={`new-${i}`}
                  className="group relative aspect-square rounded-xl bg-card border border-primary/40 overflow-hidden"
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute inset-0 flex items-center justify-center bg-error/85 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Trash2 size={14} className="text-white" />
                  </button>
                </div>
              ))}
              {remainingImages.length + newFiles.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="aspect-square rounded-xl border border-dashed border-border bg-card flex items-center justify-center text-text-muted hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  <Upload size={17} />
                </button>
              )}
            </div>
          </div>

          {/* Core Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-foreground block">Item Name</label>
              <input
                className="w-full h-10 bg-background border border-border rounded-xl px-3.5 text-sm text-foreground outline-none focus:border-primary font-medium"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Hazelnut Cappuccino"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground block">Price (₹)</label>
              <input
                type="number"
                className="w-full h-10 bg-background border border-border rounded-xl px-3.5 text-sm font-display font-bold text-foreground outline-none focus:border-primary"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="180"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground block">Description</label>
            <textarea
              className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground outline-none focus:border-primary h-20 resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Short tasting notes or ingredients..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground block">Category</label>
              <select
                className="w-full h-10 bg-background border border-border rounded-xl px-3 text-xs font-medium text-foreground outline-none focus:border-primary"
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                required
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground block">
                Prep Time (mins)
              </label>
              <input
                type="number"
                className="w-full h-10 bg-background border border-border rounded-xl px-3.5 text-xs font-medium text-foreground outline-none focus:border-primary"
                value={formData.preparationTime}
                onChange={(e) =>
                  setFormData({ ...formData, preparationTime: e.target.value })
                }
                placeholder="10"
                min="0"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-background rounded-xl border border-border">
              <span className="text-xs font-semibold text-foreground">Available</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={formData.isAvailable}
                  onChange={(e) =>
                    setFormData({ ...formData, isAvailable: e.target.checked })
                  }
                />
                <div className="w-10 h-5 bg-border rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>

            <div className="flex items-center justify-between px-3.5 py-2.5 bg-background rounded-xl border border-border">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    formData.isVeg ? "bg-green-600" : "bg-red-600"
                  }`}
                />
                <span className="text-xs font-semibold text-foreground">
                  {formData.isVeg ? "Veg" : "Non-Veg"}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={formData.isVeg}
                  onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })}
                />
                <div className="w-10 h-5 bg-red-400 rounded-full peer peer-checked:bg-green-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>
          </div>

          {/* Customizations */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowCustomizations(!showCustomizations)}
              className="w-full flex items-center justify-between px-3.5 py-3 bg-background hover:bg-card-soft transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Settings2 size={15} className="text-primary" />
                <span className="text-xs font-semibold text-foreground">
                  Customizations ({customizations.length})
                </span>
              </div>
              {showCustomizations ? (
                <ChevronUp size={16} className="text-text-muted" />
              ) : (
                <ChevronDown size={16} className="text-text-muted" />
              )}
            </button>

            <AnimatePresence>
              {showCustomizations && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="p-3.5 space-y-3 border-t border-border bg-card">
                    {customizations.map((group, gi) => (
                      <div
                        key={gi}
                        className="bg-background border border-border rounded-xl p-3 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            className="flex-1 h-9 bg-card border border-border rounded-lg px-3 text-xs font-semibold outline-none focus:border-primary"
                            placeholder="Group name (e.g. Size, Milk)"
                            value={group.groupName}
                            onChange={(e) => updateGroup(gi, "groupName", e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => removeGroup(gi)}
                            className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          <select
                            className="h-8 bg-card border border-border rounded-lg px-2.5 text-xs font-medium outline-none focus:border-primary"
                            value={group.type}
                            onChange={(e) => updateGroup(gi, "type", e.target.value)}
                          >
                            <option value="SINGLE">Single Select</option>
                            <option value="MULTIPLE">Multi Select</option>
                          </select>

                          <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={group.required}
                              onChange={(e) => updateGroup(gi, "required", e.target.checked)}
                              className="accent-primary w-3.5 h-3.5"
                            />
                            Required
                          </label>

                          {group.type === "MULTIPLE" && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-text-muted">Max:</span>
                              <input
                                type="number"
                                className="w-12 h-7 bg-card border border-border rounded-lg text-xs font-semibold outline-none focus:border-primary text-center"
                                value={group.maxSelect}
                                onChange={(e) =>
                                  updateGroup(gi, "maxSelect", parseInt(e.target.value) || 1)
                                }
                                min="1"
                              />
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          {group.options.map((opt, oi) => (
                            <div key={oi} className="flex items-center gap-2">
                              <input
                                className="flex-1 h-8 bg-card border border-border rounded-lg px-2.5 text-xs outline-none focus:border-primary"
                                placeholder="Option name"
                                value={opt.name}
                                onChange={(e) => updateOption(gi, oi, "name", e.target.value)}
                              />
                              <div className="relative w-20">
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-primary font-semibold">
                                  +₹
                                </span>
                                <input
                                  type="number"
                                  className="w-full h-8 bg-card border border-border rounded-lg pl-6 pr-2 text-xs font-medium outline-none focus:border-primary"
                                  value={opt.extraPrice}
                                  onChange={(e) =>
                                    updateOption(
                                      gi,
                                      oi,
                                      "extraPrice",
                                      parseFloat(e.target.value) || 0
                                    )
                                  }
                                  min="0"
                                />
                              </div>
                              {group.options.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeOption(gi, oi)}
                                  className="p-1 text-text-muted hover:text-error transition-colors cursor-pointer"
                                >
                                  <X size={13} />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addOption(gi)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline pt-1 cursor-pointer"
                          >
                            <Plus size={12} /> Add Option
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addGroup}
                      className="w-full py-2.5 border border-dashed border-primary/40 rounded-xl text-xs font-semibold text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus size={14} /> Add Customization Group
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            multiple
            className="hidden"
            onChange={handleFileChange}
            accept="image/*"
          />

          <button type="submit" disabled={loading} className="btn-primary w-full h-11 text-xs rounded-xl">
            {loading ? (
              <Loader2 className="animate-spin" size={17} />
            ) : (
              <>
                <Check size={15} />
                <span>{item ? "Save Changes" : "Create Item"}</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
