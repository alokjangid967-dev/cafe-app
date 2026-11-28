"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Clock,
  CheckCircle2,
  Coffee,
  Loader2,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from "lucide-react";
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
      case "PLACED":
        return "bg-accent/10 border-accent/20 text-accent";
      case "SERVED":
        return "bg-info/10 border-info/20 text-info";
      case "COMPLETED":
        return "bg-success/10 border-success/20 text-success";
      default:
        return "bg-background border-border text-text-muted";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle2 size={15} />;
      default:
        return <Clock size={15} />;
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
              Your Orders
            </h2>
            <p className="text-xs text-text-muted">Recent orders for this table</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 gap-3">
            <Loader2 className="animate-spin text-primary" size={26} />
            <p className="text-xs text-text-muted">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 space-y-2 text-center">
            <Coffee size={28} className="text-text-muted" />
            <p className="text-xs font-medium text-text-muted">
              No orders placed yet
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-background rounded-xl border border-border overflow-hidden"
              >
                <button
                  onClick={() =>
                    setExpandedOrder(
                      expandedOrder === order._id ? null : order._id
                    )
                  }
                  className="w-full p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-card-soft/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {getStatusIcon(order.status)}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-foreground">
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </p>
                      <p className="text-[11px] text-text-muted">
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {" · "}
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="text-right">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                      <p className="text-sm font-display font-bold text-primary mt-0.5">
                        ₹{order.totalAmount}
                      </p>
                    </div>
                    {expandedOrder === order._id ? (
                      <ChevronUp size={15} className="text-text-muted" />
                    ) : (
                      <ChevronDown size={15} className="text-text-muted" />
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {expandedOrder === order._id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3.5 pb-3.5 space-y-1.5 border-t border-border pt-2.5">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between items-start px-3 py-2 bg-card rounded-lg border border-border gap-2"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-primary">
                                  {item.quantity}x
                                </span>
                                <span className="text-xs font-medium text-foreground truncate">
                                  {item.name}
                                </span>
                              </div>
                              {item.customizations &&
                                item.customizations.length > 0 && (
                                  <div className="flex flex-wrap gap-1 pl-5">
                                    {item.customizations.map(
                                      (cust, ci) =>
                                        cust.selected &&
                                        cust.selected.map((sel, si) => (
                                          <span
                                            key={`${ci}-${si}`}
                                            className="text-[10px] font-medium text-primary bg-primary/8 px-1.5 py-0.5 rounded"
                                          >
                                            {sel.name}
                                          </span>
                                        ))
                                    )}
                                  </div>
                                )}
                              {item.specialInstructions && (
                                <div className="flex items-center gap-1 pl-5">
                                  <MessageSquare
                                    size={10}
                                    className="text-text-muted"
                                  />
                                  <span className="text-[10px] text-text-muted">
                                    {item.specialInstructions}
                                  </span>
                                </div>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-foreground shrink-0">
                              ₹{item.total}
                            </span>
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
