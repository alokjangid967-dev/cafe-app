"use client";
import { motion } from "framer-motion";
import {
  X,
  IndianRupee,
  Printer,
  Coffee,
  Calendar,
  Clock,
  MessageSquare,
} from "lucide-react";
import { useToast } from "@/components/Toast";

export default function OrderDetailModal({ order, onClose }) {
  const { addToast } = useToast();

  const handlePrint = () => {
    try {
      const printContent = document.getElementById("order-receipt-content");
      const originalContent = document.body.innerHTML;
      addToast("Preparing kitchen slip...", "success");
      document.body.innerHTML = printContent.innerHTML;
      window.print();
      document.body.innerHTML = originalContent;
      window.location.reload();
    } catch (err) {
      addToast("Printing failed.", "error");
    }
  };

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
        className="bg-card border border-border w-full max-w-md z-10 rounded-2xl overflow-hidden shadow-xl flex flex-col max-h-[86vh]"
      >
        <div
          id="order-receipt-content"
          className="flex flex-col flex-1 overflow-y-auto custom-scrollbar"
        >
          <div className="p-5 border-b border-border bg-card flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center">
                <Coffee size={18} />
              </div>
              <div>
                <h2 className="text-base font-display font-bold text-foreground">
                  Order Receipt
                </h2>
                <p className="text-xs font-medium text-primary">
                  Table {order.tableId?.tableNumber || "N/A"} · #
                  {order._id?.slice(-6).toUpperCase()}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <DetailStat
                icon={<Calendar size={14} />}
                label="Date"
                value={new Date(order.createdAt).toLocaleDateString()}
              />
              <DetailStat
                icon={<Clock size={14} />}
                label="Time"
                value={new Date(order.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">
                Items ({order.items.length})
              </p>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-background rounded-xl border border-border space-y-1.5"
                >
                  <div className="flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-xs font-bold shrink-0">
                        {item.quantity}x
                      </span>
                      <span className="text-xs font-semibold text-foreground truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-foreground shrink-0">
                      ₹{item.total}
                    </span>
                  </div>

                  {item.customizations && item.customizations.length > 0 && (
                    <div className="flex flex-wrap gap-1 pl-9">
                      {item.customizations.map(
                        (cust, ci) =>
                          cust.selected &&
                          cust.selected.map((sel, si) => (
                            <span
                              key={`${ci}-${si}`}
                              className="text-[10px] font-medium text-primary bg-primary/8 px-2 py-0.5 rounded-md"
                            >
                              {sel.name}
                              {sel.extraPrice > 0 && ` +₹${sel.extraPrice}`}
                            </span>
                          ))
                      )}
                    </div>
                  )}

                  {item.specialInstructions && (
                    <div className="flex items-start gap-1.5 pl-9">
                      <MessageSquare size={11} className="text-accent mt-0.5 shrink-0" />
                      <p className="text-[11px] text-accent font-medium leading-tight">
                        {item.specialInstructions}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-dashed border-border">
              <span className="text-xs font-semibold text-text-muted">
                Total Amount
              </span>
              <div className="flex items-center gap-0.5 text-primary font-display font-bold text-2xl">
                <IndianRupee size={18} strokeWidth={2.5} />
                <span>{order.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-background border-t border-border">
          <button
            onClick={handlePrint}
            className="w-full h-10 bg-card border border-border text-foreground rounded-xl font-semibold text-xs hover:text-primary hover:border-primary/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer size={15} />
            <span>Print Kitchen Slip</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function DetailStat({ icon, label, value }) {
  return (
    <div className="p-2.5 bg-background border border-border rounded-xl flex items-center gap-2.5">
      <div className="text-primary">{icon}</div>
      <div>
        <span className="text-[10px] text-text-muted block">{label}</span>
        <span className="text-xs font-semibold text-foreground">{value}</span>
      </div>
    </div>
  );
}
