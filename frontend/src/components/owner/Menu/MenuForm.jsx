"use client";
import {useState, useRef, useEffect} from "react";
import {motion, AnimatePresence} from "framer-motion";
import {X, Upload, Loader2, Plus, Trash2, ChevronDown, ChevronUp, Settings2} from "lucide-react";
import {createMenuItem, updateMenuItem} from "@/services/menuItemService";
import {useToast} from "@/components/Toast";
import {getCategories} from "@/services/categoryServices";

export default function MenuForm({item, onClose, refresh}) {
  const {addToast} = useToast();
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

  // Customization groups state
  const [customizations, setCustomizations] = useState(
    item?.customizations?.map(g => ({
      ...g,
      options: g.options.map(o => ({...o}))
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
    if (files.length + remainingImages.length + newFiles.length > 5)
      return alert("Max 5 images.");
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

  // --- Customization Helpers ---
  const addGroup = () => {
    setCustomizations(prev => [...prev, {
      groupName: "",
      type: "SINGLE",
      required: false,
      minSelect: 0,
      maxSelect: 1,
      options: [{ name: "", extraPrice: 0, isDefault: false }]
    }]);
  };

  const removeGroup = (gi) => {
    setCustomizations(prev => prev.filter((_, i) => i !== gi));
  };

  const updateGroup = (gi, field, value) => {
    setCustomizations(prev => prev.map((g, i) => i === gi ? {...g, [field]: value} : g));
  };

  const addOption = (gi) => {
    setCustomizations(prev => prev.map((g, i) => i === gi ? {
      ...g,
      options: [...g.options, { name: "", extraPrice: 0, isDefault: false }]
    } : g));
  };

  const removeOption = (gi, oi) => {
    setCustomizations(prev => prev.map((g, i) => i === gi ? {
      ...g,
      options: g.options.filter((_, j) => j !== oi)
    } : g));
  };

  const updateOption = (gi, oi, field, value) => {
    setCustomizations(prev => prev.map((g, i) => i === gi ? {
      ...g,
      options: g.options.map((o, j) => j === oi ? {...o, [field]: value} : o)
    } : g));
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

    // Serialize customizations as JSON
    const validCustomizations = customizations
      .filter(g => g.groupName.trim() && g.options.some(o => o.name.trim()))
      .map(g => ({
        ...g,
        groupName: g.groupName.trim(),
        options: g.options.filter(o => o.name.trim()).map(o => ({
          ...o,
          name: o.name.trim(),
          extraPrice: Number(o.extraPrice) || 0
        }))
      }));
    data.append("customizations", JSON.stringify(validCustomizations));

    try {
      const token = localStorage.getItem("token");
      if (item) {
        await updateMenuItem(item._id, data, token);
        addToast("Artisanal entry refined successfully.", "success");
      } else {
        await createMenuItem(data, token);
        addToast("New creation added to gallery.", "success");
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
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
      />
      <motion.div
        initial={{scale: 0.98, opacity: 0}}
        animate={{scale: 1, opacity: 1}}
        className="bg-card border border-border w-full max-w-lg z-10 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
      >
        <div className="px-8 py-6 border-b border-border flex justify-between items-center bg-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Plus size={20} />
            </div>
            <h2 className="text-xl font-display font-black text-foreground tracking-tighter italic">
              {item ? "Update Item" : "New Item"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-primary transition-colors p-2 bg-background rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8 space-y-6 overflow-y-auto no-scrollbar"
        >
          <div className="space-y-3">
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">
              Images ({remainingImages.length + newFiles.length}/5)
            </p>
            <div className="grid grid-cols-5 gap-3">
              {remainingImages.map((src, i) => (
                <div
                  key={`old-${i}`}
                  className="group relative aspect-square rounded-xl bg-background border border-border overflow-hidden"
                >
                  <img src={src} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(i)}
                    className="absolute inset-0 flex items-center justify-center bg-error/90 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} className="text-white" />
                  </button>
                </div>
              ))}
              {previews.map((src, i) => (
                <div
                  key={`new-${i}`}
                  className="group relative aspect-square rounded-xl bg-background border border-primary/30 overflow-hidden ring-1 ring-primary/40"
                >
                  <img src={src} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute inset-0 flex items-center justify-center bg-error/90 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} className="text-white" />
                  </button>
                </div>
              ))}
              {remainingImages.length + newFiles.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-border flex items-center justify-center text-text-muted hover:border-primary hover:text-primary transition-all"
                >
                  <Upload size={20} />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">
                Title
              </label>
              <input
                className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-sm text-foreground outline-none focus:border-primary font-bold"
                value={formData.name}
                onChange={(e) =>
                  setFormData({...formData, name: e.target.value})
                }
                placeholder="Cappuccino..."
                required
              />
            </div>
            <div className="relative">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1 mb-2 block">
                Price
              </label>
              <span className="absolute left-4 top-[38px] text-secondary font-black italic">
                ₹
              </span>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-2xl py-4 pl-10 pr-6 text-foreground outline-none focus:border-primary font-display font-black text-2xl"
                value={formData.price}
                onChange={(e) =>
                  setFormData({...formData, price: e.target.value})
                }
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">
                Description
              </label>
              <textarea
                className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-sm text-foreground outline-none focus:border-primary h-24 resize-none italic"
                value={formData.description}
                onChange={(e) =>
                  setFormData({...formData, description: e.target.value})
                }
                placeholder="write here..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">
                Category
              </label>
              <select
                className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-sm text-foreground outline-none focus:border-primary font-bold appearance-none"
                value={formData.categoryId}
                onChange={(e) =>
                  setFormData({...formData, categoryId: e.target.value})
                }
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
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">
                Prep Time (mins)
              </label>
              <input
                type="number"
                className="w-full bg-background border border-border rounded-2xl py-4 px-6 text-sm text-foreground outline-none focus:border-primary font-bold"
                value={formData.preparationTime}
                onChange={(e) =>
                  setFormData({...formData, preparationTime: e.target.value})
                }
                placeholder="15"
                min="0"
              />
            </div>
          </div>

          {/* Toggles Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border">
              <span className="text-xs font-black text-foreground uppercase tracking-widest">
                Available
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={formData.isAvailable}
                  onChange={(e) =>
                    setFormData({...formData, isAvailable: e.target.checked})
                  }
                />
                <div className="w-11 h-6 bg-border rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full border-2 ${formData.isVeg ? 'border-green-600 bg-green-600' : 'border-red-600 bg-red-600'}`} />
                <span className="text-xs font-black text-foreground uppercase tracking-widest">
                  {formData.isVeg ? "Veg" : "Non-Veg"}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={formData.isVeg}
                  onChange={(e) =>
                    setFormData({...formData, isVeg: e.target.checked})
                  }
                />
                <div className="w-11 h-6 bg-red-400 rounded-full peer peer-checked:bg-green-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>
          </div>

          {/* Customizations Section */}
          <div className="border border-border rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowCustomizations(!showCustomizations)}
              className="w-full flex items-center justify-between p-4 bg-background hover:bg-card-soft transition-colors"
            >
              <div className="flex items-center gap-3">
                <Settings2 size={18} className="text-primary" />
                <span className="text-xs font-black text-foreground uppercase tracking-widest">
                  Customizations ({customizations.length})
                </span>
              </div>
              {showCustomizations ? <ChevronUp size={18} className="text-text-muted" /> : <ChevronDown size={18} className="text-text-muted" />}
            </button>

            <AnimatePresence>
              {showCustomizations && (
                <motion.div
                  initial={{height: 0, opacity: 0}}
                  animate={{height: "auto", opacity: 1}}
                  exit={{height: 0, opacity: 0}}
                  className="overflow-hidden"
                >
                  <div className="p-4 space-y-4 border-t border-border">
                    {customizations.map((group, gi) => (
                      <div key={gi} className="bg-card border border-border rounded-2xl p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <input
                            className="flex-1 bg-background border border-border rounded-xl py-2 px-4 text-sm font-bold outline-none focus:border-primary"
                            placeholder="Group name (e.g. Size, Toppings)"
                            value={group.groupName}
                            onChange={(e) => updateGroup(gi, "groupName", e.target.value)}
                          />
                          <button type="button" onClick={() => removeGroup(gi)} className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          <select
                            className="bg-background border border-border rounded-xl py-2 px-3 text-xs font-bold outline-none focus:border-primary appearance-none"
                            value={group.type}
                            onChange={(e) => updateGroup(gi, "type", e.target.value)}
                          >
                            <option value="SINGLE">Single Select</option>
                            <option value="MULTIPLE">Multi Select</option>
                          </select>

                          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={group.required}
                              onChange={(e) => updateGroup(gi, "required", e.target.checked)}
                              className="accent-primary w-4 h-4"
                            />
                            Required
                          </label>

                          {group.type === "MULTIPLE" && (
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Max:</span>
                              <input
                                type="number"
                                className="w-14 bg-background border border-border rounded-lg py-1 px-2 text-xs font-bold outline-none focus:border-primary text-center"
                                value={group.maxSelect}
                                onChange={(e) => updateGroup(gi, "maxSelect", parseInt(e.target.value) || 1)}
                                min="1"
                              />
                            </div>
                          )}
                        </div>

                        {/* Options */}
                        <div className="space-y-2">
                          <p className="text-[9px] font-black text-text-muted uppercase tracking-widest">Options</p>
                          {group.options.map((opt, oi) => (
                            <div key={oi} className="flex items-center gap-2">
                              <input
                                className="flex-1 bg-background border border-border rounded-xl py-2 px-3 text-xs font-bold outline-none focus:border-primary"
                                placeholder="Option name"
                                value={opt.name}
                                onChange={(e) => updateOption(gi, oi, "name", e.target.value)}
                              />
                              <div className="relative w-24">
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-secondary font-black">+₹</span>
                                <input
                                  type="number"
                                  className="w-full bg-background border border-border rounded-xl py-2 pl-7 pr-2 text-xs font-bold outline-none focus:border-primary"
                                  value={opt.extraPrice}
                                  onChange={(e) => updateOption(gi, oi, "extraPrice", parseFloat(e.target.value) || 0)}
                                  min="0"
                                />
                              </div>
                              {group.options.length > 1 && (
                                <button type="button" onClick={() => removeOption(gi, oi)} className="p-1 text-error/60 hover:text-error transition-colors">
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addOption(gi)}
                            className="flex items-center gap-1 text-[10px] font-black text-primary uppercase tracking-widest hover:underline mt-1"
                          >
                            <Plus size={12} /> Add Option
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addGroup}
                      className="w-full py-3 border-2 border-dashed border-primary/30 rounded-2xl text-xs font-black text-primary uppercase tracking-widest hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={16} /> Add Customization Group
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
          <button
            type="submit"
            className="btn-primary w-full h-16 shadow-xl shadow-primary/20 text-sm uppercase tracking-widest font-black"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : item ? (
              "Save Changes"
            ) : (
              "Create Item"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
