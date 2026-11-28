"use client";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  X,
  IndianRupee,
  Clock,
  Plus,
  Minus,
  ChevronRight,
  MessageSquare,
  ShoppingBag,
} from "lucide-react";

export default function ProductDetailModal({ product, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [showNotes, setShowNotes] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [selections, setSelections] = useState(() => {
    if (!product.customizations || product.customizations.length === 0) return {};
    const initial = {};
    product.customizations.forEach((group) => {
      const defaults = group.options.filter((o) => o.isDefault);
      if (group.type === "SINGLE") {
        initial[group.groupName] = defaults.length > 0 ? [defaults[0]] : [];
      } else {
        initial[group.groupName] = defaults;
      }
    });
    return initial;
  });

  const hasCustomizations =
    product.customizations && product.customizations.length > 0;

  const handleSingleSelect = (groupName, option) => {
    setSelections((prev) => ({
      ...prev,
      [groupName]: [option],
    }));
  };

  const handleMultiToggle = (groupName, option, maxSelect) => {
    setSelections((prev) => {
      const current = prev[groupName] || [];
      const exists = current.find((o) => o.name === option.name);
      if (exists) {
        return {
          ...prev,
          [groupName]: current.filter((o) => o.name !== option.name),
        };
      }
      if (current.length >= maxSelect) return prev;
      return { ...prev, [groupName]: [...current, option] };
    });
  };

  const totalPrice = useMemo(() => {
    let extra = 0;
    if (hasCustomizations) {
      Object.values(selections).forEach((selected) => {
        selected.forEach((opt) => {
          extra += opt.extraPrice || 0;
        });
      });
    }
    return (product.price + extra) * qty;
  }, [selections, qty, product.price, hasCustomizations]);

  const isValid = useMemo(() => {
    if (!hasCustomizations) return true;
    return product.customizations.every((group) => {
      if (!group.required) return true;
      const sel = selections[group.groupName] || [];
      return sel.length > 0;
    });
  }, [selections, hasCustomizations, product.customizations]);

  const handleAdd = () => {
    if (!isValid) return;

    const customizationsPayload = hasCustomizations
      ? Object.entries(selections)
          .filter(([_, selected]) => selected.length > 0)
          .map(([groupName, selected]) => ({
            groupName,
            selected: selected.map((o) => ({
              name: o.name,
              extraPrice: o.extraPrice || 0,
            })),
          }))
      : [];

    onAdd(product, qty, customizationsPayload, specialInstructions.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-xs"
      />
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 12 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="bg-card border border-border w-full max-w-md z-10 rounded-2xl overflow-hidden shadow-xl relative flex flex-col max-h-[88vh]"
      >
        {/* Image Header */}
        <div className="h-48 relative shrink-0 bg-background">
          <img
            src={product.images?.[0] || "/placeholder-food.jpg"}
            className="w-full h-full object-cover"
            alt={product.name}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full text-foreground flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>

          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            {product.categoryId?.name && (
              <span className="bg-card/95 text-foreground text-[10px] font-semibold px-2.5 py-1 rounded-lg shadow-xs">
                {product.categoryId.name}
              </span>
            )}
            <div
              className={`w-5 h-5 border-[1.5px] rounded bg-white/95 flex items-center justify-center ${
                product.isVeg ? "border-green-600" : "border-red-600"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  product.isVeg ? "bg-green-600" : "bg-red-600"
                }`}
              />
            </div>
          </div>

          {product.preparationTime > 0 && (
            <div className="absolute bottom-3 right-4 flex items-center gap-1 bg-white/95 text-foreground text-[10px] font-semibold px-2.5 py-1 rounded-lg shadow-xs">
              <Clock size={11} className="text-primary" /> {product.preparationTime}{" "}
              min
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-display font-bold text-foreground leading-snug">
                {product.name}
              </h3>
              <p className="text-xs text-text-muted mt-1 leading-relaxed">
                {product.description || "Freshly crafted by our kitchen team."}
              </p>
            </div>
            <div className="flex items-center text-primary font-display font-bold text-lg shrink-0">
              <IndianRupee size={15} strokeWidth={2.5} />
              <span>{product.price}</span>
            </div>
          </div>

          {/* Customization Groups */}
          {hasCustomizations && (
            <div className="space-y-3">
              {product.customizations.map((group) => (
                <div
                  key={group._id || group.groupName}
                  className="bg-background border border-border rounded-xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-foreground">
                        {group.groupName}
                      </h4>
                      {group.required && (
                        <span className="text-[10px] font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                          Required
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-text-muted font-medium">
                      {group.type === "SINGLE"
                        ? "Pick 1"
                        : `Up to ${group.maxSelect}`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.options.map((option) => {
                      const isSelected = (
                        selections[group.groupName] || []
                      ).find((o) => o.name === option.name);
                      return (
                        <button
                          key={option._id || option.name}
                          type="button"
                          onClick={() => {
                            if (group.type === "SINGLE") {
                              handleSingleSelect(group.groupName, option);
                            } else {
                              handleMultiToggle(
                                group.groupName,
                                option,
                                group.maxSelect
                              );
                            }
                          }}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-primary border-primary text-white shadow-xs"
                              : "bg-card border-border text-foreground hover:border-primary/50"
                          }`}
                        >
                          {option.name}
                          {option.extraPrice > 0 && (
                            <span
                              className={`ml-1 ${
                                isSelected ? "text-white/85" : "text-primary"
                              }`}
                            >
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
              className="flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              <MessageSquare size={13} />
              <span>{showNotes ? "Hide" : "Add"} cooking instructions</span>
              <ChevronRight
                size={13}
                className={`transition-transform ${showNotes ? "rotate-90" : ""}`}
              />
            </button>
            {showNotes && (
              <motion.textarea
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full mt-2 bg-background border border-border rounded-xl p-3 text-xs text-foreground outline-none focus:border-primary resize-none h-20"
                placeholder="e.g. Less sugar, oat milk, extra hot..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                maxLength={500}
              />
            )}
          </div>
        </div>

        {/* Bottom Stepper + Add CTA */}
        <div className="p-4 border-t border-border bg-card shrink-0 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-background px-2.5 h-11 rounded-xl border border-border">
            <button
              type="button"
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="w-7 h-7 rounded-lg hover:bg-card flex items-center justify-center text-primary cursor-pointer"
            >
              <Minus size={14} />
            </button>
            <span className="font-display font-bold text-sm text-foreground w-5 text-center">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(qty + 1)}
              className="w-7 h-7 rounded-lg hover:bg-card flex items-center justify-center text-primary cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!isValid}
            className="flex-1 h-11 btn-primary text-xs rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={15} />
            <span>Add to Basket · ₹{totalPrice}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
