"use client";
import {useState} from "react";
import {motion, AnimatePresence} from "framer-motion";
import {
  X,
  Calendar,
  Info,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
} from "lucide-react";
import {useToast} from "@/components/Toast";

export default function MenuItemDetail({item, onClose}) {
  const {addToast} = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const nextImage = () =>
    setActiveImage((p) => (p === item.images.length - 1 ? 0 : p + 1));
  const prevImage = () =>
    setActiveImage((p) => (p === 0 ? item.images.length - 1 : p - 1));

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-10">
      {/* Dynamic Backdrop with reduced blur for mobile performance */}
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-md md:backdrop-blur-xl"
      />

      <motion.div
        initial={{scale: 0.95, opacity: 0, y: 30}}
        animate={{scale: 1, opacity: 1, y: 0}}
        exit={{scale: 0.95, opacity: 0, y: 30}}
        className="bg-card border border-border w-full max-w-5xl z-10 rounded-[2rem] md:rounded-[3rem] overflow-hidden flex flex-col lg:flex-row max-h-[90vh] shadow-2xl relative"
      >
        {/* 1. Image Section: Fixed height on mobile, full height on desktop */}
        <div className="w-full lg:w-1/2 h-[300px] sm:h-[400px] lg:h-auto bg-background relative flex flex-col border-b lg:border-b-0 lg:border-r border-border shrink-0">
          <div className="relative flex-1 group overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={item.images[activeImage]}
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            {/* Nav Arrows: Always visible on mobile touch, hover on desktop */}
            {item.images.length > 1 && (
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between z-20">
                <button
                  onClick={prevImage}
                  className="p-2 md:p-3 bg-white/90 rounded-full shadow-lg text-primary active:scale-90 transition-all"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={nextImage}
                  className="p-2 md:p-3 bg-white/90 rounded-full shadow-lg text-primary active:scale-90 transition-all"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Thumbnails: Hidden if only 1 image, scrollable on mobile */}
          {item.images.length > 1 && (
            <div className="p-4 bg-card flex items-center gap-3 overflow-x-auto no-scrollbar shrink-0">
              {item.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative w-14 h-14 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${activeImage === idx ? "border-primary shadow-md" : "border-transparent opacity-60"}`}
                >
                  <img src={img} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Content Section: Scrollable area */}
        <div className="flex-1 p-4 md:p-5 lg:p-7 overflow-y-auto no-scrollbar flex flex-col bg-card">
          {/* Header */}
          <div className="flex justify-between items-start mb-3 md:mb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                  Item Details
                </p>
                {/* Veg/Non-Veg Badge */}
                <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                  <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                </div>
                <span className={`text-[8px] font-black uppercase tracking-wider ${item.isVeg ? 'text-green-600' : 'text-red-600'}`}>
                  {item.isVeg ? 'Veg' : 'Non-Veg'}
                </span>
              </div>
              <h2 className="text-2xl md:text-4xl font-display font-black text-foreground tracking-tighter italic leading-tight">
                {item.name}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 md:p-3 bg-background border border-border rounded-xl md:rounded-2xl text-text-muted hover:text-primary transition-all shrink-0"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4 md:space-y-4 flex-1">
            {/* Pricing Card */}
            <div className="p-4 bg-background rounded-[1.5rem] md:rounded-[2.5rem] border border-border relative overflow-hidden">
              <div className="relative z-10 flex flex-col">
                <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2">
                  Price
                </p>
                <div className="flex items-center gap-2 text-primary font-display font-black text-4xl italic">
                  <span className="text-2xl md:text-3xl text-secondary">₹</span>
                  {item.price}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Info size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">
                  Description
                </span>
              </div>
              <p className="text-foreground text-sm leading-relaxed italic bg-background p-5 md:p-6 rounded-[1.2rem] md:rounded-[2rem] border border-border">
                "{item.description || "Artisanal notes pending."}"
              </p>
            </div>

            {/* Customizations Display */}
            {item.customizations && item.customizations.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary">
                  <Layers size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    Customizations ({item.customizations.length} groups)
                  </span>
                </div>
                <div className="space-y-2">
                  {item.customizations.map((group, gi) => (
                    <div key={gi} className="bg-background p-4 rounded-2xl border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-black text-foreground uppercase tracking-wider">{group.groupName}</span>
                        <span className="text-[8px] font-bold text-white bg-primary/70 px-2 py-0.5 rounded-full uppercase">
                          {group.type === "SINGLE" ? "Pick 1" : `Pick up to ${group.maxSelect}`}
                        </span>
                        {group.required && (
                          <span className="text-[8px] font-bold text-white bg-accent px-2 py-0.5 rounded-full uppercase">Required</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {group.options.map((opt, oi) => (
                          <span key={oi} className="text-[10px] font-bold text-foreground bg-card border border-border px-3 py-1 rounded-full">
                            {opt.name}
                            {opt.extraPrice > 0 && <span className="text-secondary ml-1">+₹{opt.extraPrice}</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata Grid: 1 column on tiny screens, 2 on tablet */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailStat
                icon={<Layers size={18} />}
                label="Category"
                value={item.categoryId?.name || "Bespoke Select"}
              />
              {item.preparationTime > 0 && (
                <DetailStat
                  icon={<Clock size={18} />}
                  label="Prep Time"
                  value={`${item.preparationTime} minutes`}
                />
              )}
              <DetailStat
                icon={<Calendar size={18} />}
                label="Listed On"
                value={new Date(item.createdAt).toLocaleDateString()}
              />
              <DetailStat
                icon={<Clock size={18} />}
                label="Last Refined"
                value={new Date(item.updatedAt).toLocaleDateString()}
              />
            </div>
          </div>

          {/* Action Button: Fixed at bottom of scrollable area */}
          <button
            onClick={onClose}
            className="btn-primary w-full h-14 md:h-16 mt-10 md:mt-12 text-xs md:text-sm uppercase tracking-widest font-black shadow-xl shadow-primary/20 shrink-0"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function DetailStat({icon, label, value}) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-[1.2rem] md:rounded-[1.8rem] bg-background border border-border">
      <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-card border border-border flex items-center justify-center text-primary shadow-sm shrink-0">
        {icon}
      </div>
      <div className="overflow-hidden">
        <p className="text-[9px] font-black text-text-muted uppercase tracking-widest mb-0.5 md:mb-1">
          {label}
        </p>
        <p className="text-xs text-foreground font-black truncate">{value}</p>
      </div>
    </div>
  );
}
