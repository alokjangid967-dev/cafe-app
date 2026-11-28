"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, CheckCircle2, Coffee, Loader2, IndianRupee, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { getCustomerOrdersByTable } from "@/services/customerServices";

export default function OrderHistory({ tableId, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getCustomerOrdersByTable(tableId);
        setOrders(res.data);
      } catch (err) {
        console.error("Order history fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [tableId]);

  const getStatusColor = (status) => {
    switch (status) {
      case "PLACED": return "bg-accent/10 border-accent/20 text-accent";
      case "SERVED": return "bg-info/10 border-info/20 text-info";
      case "COMPLETED": return "bg-success/10 border-success/20 text-success";
      default: return "bg-border text-text-muted";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "COMPLETED": return <CheckCircle2 size={14} />;
      default: return <Clock size={14} />;
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-foreground/30 backdrop-blur-md" />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25 }}
        className="w-full max-w-lg bg-card border-t-2 border-secondary rounded-t-[3.5rem] p-8 pb-14 z-10 max-h-[85vh] overflow-y-auto no-scrollbar shadow-2xl"
      >
        <div className="flex justify-between items-center mb-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-display font-black text-foreground uppercase tracking-tighter italic leading-none">Your Orders</h2>
            <p className="text-[10px] font-black text-secondary uppercase tracking-[0.3em]">Order History</p>
          </div>
          <button onClick={onClose} className="p-3 bg-background rounded-full text-text-muted border border-border"><X size={20} /></button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="animate-spin text-primary mb-4" size={32} />
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em]">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Coffee size={40} className="text-border" />
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] italic">No orders placed yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="bg-background rounded-[2rem] border border-border overflow-hidden">
                {/* Order Header */}
                <button
                  onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                  className="w-full p-5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black text-foreground uppercase tracking-wider">
                        {order.items.length} {order.items.length === 1 ? "item" : "items"}
                      </p>
                      <p className="text-[9px] text-text-muted font-bold">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        {" · "}
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <p className="text-lg font-display font-black text-primary mt-1">₹{order.totalAmount}</p>
                    </div>
                    {expandedOrder === order._id ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
                  </div>
                </button>

                {/* Expanded Items */}
                <AnimatePresence>
                  {expandedOrder === order._id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 space-y-2 border-t border-border pt-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-start px-3 py-2 bg-card rounded-xl border border-border">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-primary italic">{item.quantity}x</span>
                                <span className="text-xs font-bold text-foreground">{item.name}</span>
                              </div>
                              {/* Customization tags */}
                              {item.customizations && item.customizations.length > 0 && (
                                <div className="flex flex-wrap gap-1 ml-5">
                                  {item.customizations.map((cust, ci) => (
                                    cust.selected && cust.selected.map((sel, si) => (
                                      <span key={`${ci}-${si}`} className="text-[7px] font-bold text-secondary bg-secondary/10 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                                        {sel.name}
                                      </span>
                                    ))
                                  ))}
                                </div>
                              )}
                              {item.specialInstructions && (
                                <div className="flex items-center gap-1 ml-5">
                                  <MessageSquare size={8} className="text-text-muted" />
                                  <span className="text-[8px] text-text-muted italic">{item.specialInstructions}</span>
                                </div>
                              )}
                            </div>
                            <span className="text-xs font-black text-foreground shrink-0">₹{item.total}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
