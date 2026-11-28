"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Trash2,
  CheckCircle2,
  Loader2,
  IndianRupee,
  Coffee,
  MessageSquare,
  Plus,
  Minus,
} from "lucide-react";
import { createCustomerOrder } from "@/services/customerServices";
import { useToast } from "@/components/Toast";

export default function CartDrawer({
  cart,
  updateQuantity,
  clearCart,
  onClose,
  userId,
  tableId,
}) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const total = cart.reduce(
    (acc, item) => acc + (item.price + (item.extraPrice || 0)) * item.quantity,
    0
  );

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderData = {
        userId,
        tableId,
        items: cart.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          customizations: item.customizations || [],
          specialInstructions: item.specialInstructions || "",
        })),
      };
      await createCustomerOrder(orderData);
      setSuccess(true);
      setTimeout(() => {
        if (clearCart) clearCart();
        onClose();
      }, 2000);
    } catch (err) {
      addToast(err?.message || err || "Failed to place order", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-xs"
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="w-full max-w-md bg-card border-t sm:border border-border rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 z-10 max-h-[85vh] overflow-y-auto custom-scrollbar shadow-xl"
      >
        <div className="flex justify-between items-center pb-4 border-b border-border mb-4">
          <div>
            <h2 className="text-lg font-display font-bold text-foreground">
              Your Basket
            </h2>
            <p className="text-xs text-text-muted">
              Review items before sending to kitchen
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-14 text-center space-y-3">
            <div className="w-16 h-16 bg-success/10 rounded-2xl flex items-center justify-center text-success border border-success/20">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <h3 className="text-lg font-display font-bold text-foreground">
                Order Confirmed!
              </h3>
              <p className="text-xs text-text-muted mt-1">
                Our kitchen has received your order.
              </p>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 space-y-2 text-center">
            <Coffee size={30} className="text-text-muted" />
            <p className="text-xs font-medium text-text-muted">
              Your basket is empty
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2.5">
              {cart.map((item) => (
                <div
                  key={item.cartKey}
                  className="bg-background p-3 rounded-xl border border-border flex items-center gap-3"
                >
                  <div className="relative shrink-0">
                    <img
                      src={item.image || "/placeholder-food.jpg"}
                      alt={item.name}
                      className="w-14 h-14 rounded-lg object-cover border border-border"
                    />
                    <div
                      className={`absolute top-1 left-1 w-3.5 h-3.5 border-[1.5px] rounded-sm flex items-center justify-center bg-white ${
                        item.isVeg ? "border-green-600" : "border-red-600"
                      }`}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.isVeg ? "bg-green-600" : "bg-red-600"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-xs font-bold text-primary">
                      ₹{item.price + (item.extraPrice || 0)}
                    </p>

                    {item.customizations && item.customizations.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {item.customizations.map((cust, ci) =>
                          cust.selected.map((sel, si) => (
                            <span
                              key={`${ci}-${si}`}
                              className="text-[10px] font-medium text-primary bg-primary/8 px-1.5 py-0.5 rounded"
                            >
                              {sel.name}
                              {sel.extraPrice > 0 && ` +₹${sel.extraPrice}`}
                            </span>
                          ))
                        )}
                      </div>
                    )}

                    {item.specialInstructions && (
                      <div className="flex items-start gap-1">
                        <MessageSquare
                          size={10}
                          className="text-text-muted mt-0.5 shrink-0"
                        />
                        <p className="text-[10px] text-text-muted line-clamp-1">
                          {item.specialInstructions}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 bg-card border border-border px-1.5 py-1 rounded-lg shrink-0">
                    <button
                      onClick={() => updateQuantity(item.cartKey, -1)}
                      className="w-6 h-6 rounded hover:bg-background flex items-center justify-center text-text-muted hover:text-error cursor-pointer"
                    >
                      {item.quantity === 1 ? (
                        <Trash2 size={13} />
                      ) : (
                        <Minus size={13} />
                      )}
                    </button>
                    <span className="text-xs font-bold text-foreground w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartKey, 1)}
                      className="w-6 h-6 rounded hover:bg-background flex items-center justify-center text-primary cursor-pointer"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-dashed border-border flex justify-between items-center">
              <span className="text-xs font-semibold text-text-muted">
                Total Payable
              </span>
              <div className="flex items-center gap-0.5 text-primary font-display font-bold text-2xl">
                <IndianRupee size={18} strokeWidth={2.5} />
                <span>{total}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full h-12 btn-accent rounded-xl text-sm disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                "Place Order"
              )}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
