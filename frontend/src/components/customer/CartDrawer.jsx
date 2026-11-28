"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Trash2, CheckCircle2, Loader2, IndianRupee, Coffee, MessageSquare } from "lucide-react";
import { createCustomerOrder } from "@/services/customerServices";
import { useToast } from "@/components/Toast";

export default function CartDrawer({ cart, updateQuantity, clearCart, onClose, userId, tableId }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const total = cart.reduce((acc, item) => acc + (item.price + (item.extraPrice || 0)) * item.quantity, 0);

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderData = {
        userId,
        tableId,
        items: cart.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          customizations: item.customizations || [],
          specialInstructions: item.specialInstructions || ""
        }))
      };
      await createCustomerOrder(orderData);
      setSuccess(true);
      setTimeout(() => {
        if (clearCart) clearCart();
        onClose();
      }, 2000);
    } catch (err) { addToast(err, "error"); } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-foreground/30 backdrop-blur-md" />
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25 }} className="w-full max-w-lg bg-card border-t-2 border-primary rounded-t-[3.5rem] p-8 pb-14 z-10 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl">
        <div className="flex justify-between items-center mb-10">
          <div className="space-y-1"><h2 className="text-3xl font-display font-black text-foreground uppercase tracking-tighter italic leading-none">Your Basket</h2><p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]"></p></div>
          <button onClick={onClose} className="p-3 bg-background rounded-full text-text-muted border border-border"><X size={20} /></button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
             <div className="w-24 h-24 bg-success/10 rounded-[2.5rem] flex items-center justify-center text-success border border-success/20 shadow-2xl"><CheckCircle2 size={48} className="animate-pulse" /></div>
             <div className="space-y-2"><h3 className="text-3xl font-display font-black text-foreground uppercase tracking-tight italic">Order Confirmed</h3><p className="text-text-muted text-[10px] font-black uppercase tracking-[0.3em]">Our Chefs have been notified</p></div>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4"><Coffee size={40} className="text-border" /><p className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] italic">Your basket is currently empty</p></div>
        ) : (
          <div className="space-y-10">
            <div className="space-y-5">
              {cart.map((item) => (
                <div key={item.cartKey} className="bg-background p-5 rounded-[2rem] border border-border shadow-sm group">
                  <div className="flex items-center gap-5">
                    <div className="relative shrink-0">
                      <img src={item.image} className="w-20 h-20 rounded-2xl object-cover border border-border shadow-sm" />
                      {/* Veg/Non-Veg badge */}
                      <div className={`absolute top-1 left-1 w-3.5 h-3.5 border-[1.5px] rounded-sm flex items-center justify-center bg-white ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                      </div>
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-black text-foreground uppercase tracking-tight italic">{item.name}</p>
                      <p className="text-lg font-display font-black text-primary leading-none">₹{item.price + (item.extraPrice || 0)}</p>
                      
                      {/* Customization Tags */}
                      {item.customizations && item.customizations.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.customizations.map((cust, ci) => (
                            cust.selected.map((sel, si) => (
                              <span key={`${ci}-${si}`} className="text-[8px] font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {sel.name}{sel.extraPrice > 0 && ` +₹${sel.extraPrice}`}
                              </span>
                            ))
                          ))}
                        </div>
                      )}

                      {/* Special Instructions */}
                      {item.specialInstructions && (
                        <div className="flex items-start gap-1 mt-1">
                          <MessageSquare size={10} className="text-text-muted mt-0.5 shrink-0" />
                          <p className="text-[9px] text-text-muted italic leading-tight line-clamp-2">{item.specialInstructions}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-2 bg-card border border-border p-2 rounded-2xl shadow-inner">
                      <button onClick={() => updateQuantity(item.cartKey, 1)} className="text-secondary font-black text-xl">+</button>
                      <span className="text-foreground font-black text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartKey, -1)} className="text-text-muted"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-10 border-t-2 border-dashed border-border flex justify-between items-end">
               <div className="space-y-1"><span className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em]">Total Price</span><p className="text-[8px] font-bold text-secondary uppercase tracking-widest italic"></p></div>
               <div className="flex items-center gap-2 text-primary"><IndianRupee size={24} strokeWidth={3} /><span className="text-5xl font-display font-black tracking-tighter italic">{total}</span></div>
            </div>

            <button onClick={handlePlaceOrder} disabled={loading} className="w-full h-18 bg-primary hover:bg-primary-hover text-white rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3">
              {loading ? <Loader2 className="animate-spin" size={24} /> : "Finalize Order"}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}