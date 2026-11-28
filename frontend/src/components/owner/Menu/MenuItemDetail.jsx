"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  IndianRupee,
} from "lucide-react";

export default function MenuItemDetail({ item, onClose }) {
  const [activeImage, setActiveImage] = useState(0);
  const images = item.images || [];
  const nextImage = () =>
    setActiveImage((p) => (p === images.length - 1 ? 0 : p + 1));
  const prevImage = () =>
    setActiveImage((p) => (p === 0 ? images.length - 1 : p - 1));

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
        className="bg-card border border-border w-full max-w-3xl z-10 rounded-2xl overflow-hidden flex flex-col lg:flex-row max-h-[88vh] shadow-xl relative"
      >
        {/* Left Image Pane */}
        <div className="w-full lg:w-[44%] h-60 sm:h-72 lg:h-auto bg-background relative flex flex-col border-b lg:border-b-0 lg:border-r border-border shrink-0">
          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={images[activeImage] || "/placeholder-food.jpg"}
                alt={item.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            {images.length > 1 && (
              <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex justify-between z-20">
                <button
                  onClick={prevImage}
                  className="w-8 h-8 bg-white/90 rounded-full shadow-sm text-primary flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={nextImage}
                  className="w-8 h-8 bg-white/90 rounded-full shadow-sm text-primary flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="p-3 bg-card border-t border-border flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative w-12 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImage === idx
                      ? "border-primary"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details Pane */}
        <div className="flex-1 p-5 md:p-6 overflow-y-auto custom-scrollbar flex flex-col gap-4 bg-card">
          <div className="flex justify-between items-start gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div
                  className={`w-4 h-4 border-[1.5px] rounded flex items-center justify-center ${
                    item.isVeg ? "border-green-600" : "border-red-600"
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${
                      item.isVeg ? "bg-green-600" : "bg-red-600"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    item.isVeg ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {item.isVeg ? "Veg" : "Non-Veg"}
                </span>
              </div>
              <h2 className="text-xl font-display font-bold text-foreground leading-tight">
                {item.name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-foreground flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Price & Description Boxes */}
          <div className="grid grid-cols-1 gap-3">
            <div className="p-3.5 bg-background rounded-xl border border-border flex items-center justify-between">
              <span className="text-xs font-medium text-text-muted">Menu Price</span>
              <div className="flex items-center text-primary font-display font-bold text-2xl">
                <IndianRupee size={18} strokeWidth={2.5} />
                <span>{item.price}</span>
              </div>
            </div>

            <div className="p-3.5 bg-background rounded-xl border border-border space-y-1">
              <span className="text-[11px] font-medium text-text-muted block">
                Description
              </span>
              <p className="text-xs text-foreground leading-relaxed">
                {item.description || "No description provided."}
              </p>
            </div>
          </div>

          {/* Customizations */}
          {item.customizations && item.customizations.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-foreground block">
                Customizations ({item.customizations.length})
              </span>
              <div className="space-y-2">
                {item.customizations.map((group, gi) => (
                  <div
                    key={gi}
                    className="bg-background p-3 rounded-xl border border-border space-y-2"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-foreground">
                        {group.groupName}
                      </span>
                      <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {group.type === "SINGLE"
                          ? "Pick 1"
                          : `Pick up to ${group.maxSelect}`}
                      </span>
                      {group.required && (
                        <span className="text-[10px] font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                          Required
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.options.map((opt, oi) => (
                        <span
                          key={oi}
                          className="text-[11px] font-medium text-foreground bg-card border border-border px-2.5 py-1 rounded-lg"
                        >
                          {opt.name}
                          {opt.extraPrice > 0 && (
                            <span className="text-primary ml-1">+₹{opt.extraPrice}</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Small Metadata Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <DetailStat
              icon={<Layers size={14} />}
              label="Category"
              value={item.categoryId?.name || "General"}
            />
            {item.preparationTime > 0 && (
              <DetailStat
                icon={<Clock size={14} />}
                label="Prep Time"
                value={`${item.preparationTime} min`}
              />
            )}
            <DetailStat
              icon={<Calendar size={14} />}
              label="Created"
              value={new Date(item.createdAt).toLocaleDateString()}
            />
            <DetailStat
              icon={<Clock size={14} />}
              label="Updated"
              value={new Date(item.updatedAt).toLocaleDateString()}
            />
          </div>

          <button
            onClick={onClose}
            className="btn-primary w-full h-10 mt-auto text-xs rounded-xl shrink-0"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function DetailStat({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-background border border-border">
      <div className="w-8 h-8 rounded-lg bg-card border border-border flex items-center justify-center text-primary shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-text-muted">{label}</p>
        <p className="text-xs text-foreground font-semibold truncate">{value}</p>
      </div>
    </div>
  );
}
