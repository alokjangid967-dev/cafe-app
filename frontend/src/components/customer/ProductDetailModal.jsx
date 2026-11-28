"use client";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { X, IndianRupee, Sparkles, Clock, Plus, Minus, ChevronRight, MessageSquare } from "lucide-react";

export default function ProductDetailModal({ product, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [showNotes, setShowNotes] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Initialize selections — pick defaults or empty
  const [selections, setSelections] = useState(() => {
    if (!product.customizations || product.customizations.length === 0) return {};
    const initial = {};
    product.customizations.forEach(group => {
      const defaults = group.options.filter(o => o.isDefault);
      if (group.type === "SINGLE") {
        initial[group.groupName] = defaults.length > 0 ? [defaults[0]] : [];
      } else {
        initial[group.groupName] = defaults;
      }
    });
    return initial;
  });

  const hasCustomizations = product.customizations && product.customizations.length > 0;

  // Toggle a single-select option
  const handleSingleSelect = (groupName, option) => {
    setSelections(prev => ({
      ...prev,
      [groupName]: [option]
    }));
  };

  // Toggle a multi-select option
  const handleMultiToggle = (groupName, option, maxSelect) => {
    setSelections(prev => {
      const current = prev[groupName] || [];
      const exists = current.find(o => o.name === option.name);
      if (exists) {
        return { ...prev, [groupName]: current.filter(o => o.name !== option.name) };
      }
      if (current.length >= maxSelect) return prev;
      return { ...prev, [groupName]: [...current, option] };
    });
  };

  // Calculate total price
  const totalPrice = useMemo(() => {
    let extra = 0;
    if (hasCustomizations) {
      Object.values(selections).forEach(selected => {
        selected.forEach(opt => { extra += opt.extraPrice || 0; });
      });
    }
    return (product.price + extra) * qty;
  }, [selections, qty, product.price, hasCustomizations]);

  // Check if all required groups are selected
  const isValid = useMemo(() => {
    if (!hasCustomizations) return true;
    return product.customizations.every(group => {
      if (!group.required) return true;
      const sel = selections[group.groupName] || [];
      return sel.length > 0;
    });
  }, [selections, hasCustomizations, product.customizations]);

  const handleAdd = () => {
    if (!isValid) return;

    // Build customization payload
    const customizationsPayload = hasCustomizations
      ? Object.entries(selections)
          .filter(([_, selected]) => selected.length > 0)
          .map(([groupName, selected]) => ({
            groupName,
            selected: selected.map(o => ({ name: o.name, extraPrice: o.extraPrice || 0 }))
          }))
      : [];

    onAdd(product, qty, customizationsPayload, specialInstructions.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-foreground/30 backdrop-blur-md" />
      <motion.div initial={{ scale: 0.9, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 40 }} className="bg-card border border-border w-full max-w-md z-10 rounded-[3rem] overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        
        {/* Image Header */}
        <div className="h-56 relative shrink-0">
          <img src={product.images?.[0]} className="w-full h-full object-cover" alt={product.name} />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent" />
          <button onClick={onClose} className="absolute top-6 right-6 p-3 bg-white/20 backdrop-blur-md rounded-full text-white"><X size={20}/></button>
          
          <div className="absolute bottom-6 left-8 flex items-center gap-2">
            <span className="bg-secondary text-white text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg">{product.categoryId?.name}</span>
            {/* Veg / Non-Veg Badge */}
            <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${product.isVeg ? 'border-green-600' : 'border-red-600'}`}>
              <div className={`w-2.5 h-2.5 rounded-full ${product.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
            </div>
          </div>

          {product.preparationTime > 0 && (
            <div className="absolute bottom-6 right-8 flex items-center gap-1 bg-white/90 text-foreground text-[9px] font-black px-3 py-1 rounded-lg backdrop-blur-sm">
              <Clock size={10} /> {product.preparationTime} min
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="p-8 pt-4 space-y-5">
            {/* Title + Description */}
            <div className="space-y-1">
              <h3 className="text-3xl font-display font-black text-foreground uppercase tracking-tight italic">{product.name}</h3>
              <p className="text-[11px] font-bold text-text-muted uppercase tracking-[0.2em] italic leading-relaxed">{product.description || "Artisanal notes pending from our kitchen atelier."}</p>
            </div>

            {/* Base Price */}
            <div className="flex items-center gap-1 text-primary">
              <IndianRupee size={18} strokeWidth={3} />
              <span className="text-2xl font-display font-black italic">{product.price}</span>
              {hasCustomizations && <span className="text-[10px] text-text-muted font-bold ml-1 uppercase tracking-wider">base price</span>}
            </div>

            {/* Customization Groups */}
            {hasCustomizations && (
              <div className="space-y-4">
                {product.customizations.map((group) => (
                  <div key={group._id || group.groupName} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-black text-foreground uppercase tracking-widest">{group.groupName}</h4>
                        {group.required && (
                          <span className="text-[8px] font-black text-white bg-accent px-2 py-0.5 rounded-full uppercase tracking-wider">Required</span>
                        )}
                      </div>
                      <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider">
                        {group.type === "SINGLE" ? "Choose 1" : `Choose up to ${group.maxSelect}`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {group.options.map((option) => {
                        const isSelected = (selections[group.groupName] || []).find(o => o.name === option.name);
                        return (
                          <button
                            key={option._id || option.name}
                            type="button"
                            onClick={() => {
                              if (group.type === "SINGLE") {
                                handleSingleSelect(group.groupName, option);
                              } else {
                                handleMultiToggle(group.groupName, option, group.maxSelect);
                              }
                            }}
                            className={`px-4 py-2.5 rounded-2xl border-2 text-xs font-black uppercase tracking-wider transition-all ${
                              isSelected
                                ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
                                : "bg-background border-border text-foreground hover:border-primary/50"
                            }`}
                          >
                            {option.name}
                            {option.extraPrice > 0 && (
                              <span className={`ml-1 ${isSelected ? 'text-white/80' : 'text-secondary'}`}>
                                +₹{option.extraPrice}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Special Instructions */}
            <div>
              <button
                type="button"
                onClick={() => setShowNotes(!showNotes)}
                className="flex items-center gap-2 text-[10px] font-black text-text-muted uppercase tracking-widest hover:text-primary transition-colors"
              >
                <MessageSquare size={14} />
                {showNotes ? "Hide" : "Add"} Special Instructions
                <ChevronRight size={12} className={`transition-transform ${showNotes ? 'rotate-90' : ''}`} />
              </button>
              {showNotes && (
                <motion.textarea
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="w-full mt-2 bg-background border border-border rounded-2xl py-3 px-4 text-sm text-foreground outline-none focus:border-primary resize-none h-20 italic"
                  placeholder="e.g. No onions, less spicy, extra sauce..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  maxLength={500}
                />
              )}
            </div>
          </div>
        </div>

        {/* Fixed Bottom — Qty + Add Button */}
        <div className="p-6 border-t border-border bg-card shrink-0 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 bg-background px-4 py-2 rounded-2xl border border-border shadow-inner">
               <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="text-primary hover:scale-110"><Minus size={16} /></button>
               <span className="font-display font-black text-xl text-foreground w-6 text-center">{qty}</span>
               <button type="button" onClick={() => setQty(qty + 1)} className="text-primary hover:scale-110"><Plus size={16} /></button>
            </div>
            <div className="flex items-center gap-1 text-primary">
              <IndianRupee size={20} strokeWidth={3} />
              <span className="text-3xl font-display font-black italic">{totalPrice}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!isValid}
            className="w-full h-14 bg-primary text-white rounded-[1.8rem] flex items-center justify-center gap-3 text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add to Cart <Sparkles size={18} />
          </button>
        </div>

      </motion.div>
    </div>
  );
}