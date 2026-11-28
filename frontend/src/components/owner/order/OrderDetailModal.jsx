"use client";
import {motion} from "framer-motion";
import {
  X,
  IndianRupee,
  Printer,
  Coffee,
  Hash,
  Calendar,
  Clock,
  MessageSquare,
} from "lucide-react";
import {useToast} from "@/components/Toast";

export default function OrderDetailModal({order, onClose}) {
  const {addToast} = useToast();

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
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4">
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-md"
      />

      <motion.div
        initial={{scale: 0.95, opacity: 0, y: 20}}
        animate={{scale: 1, opacity: 1, y: 0}}
        className="bg-card border border-border w-full max-w-xl z-10 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
      >
        <div
          id="order-receipt-content"
          className="flex flex-col flex-1 overflow-y-auto no-scrollbar"
        >
          <div className="p-8 border-b border-border bg-card flex justify-between items-center relative">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white">
                <Coffee size={24} />
              </div>
              <div>
                <h2 className="text-xl font-display font-black text-foreground uppercase tracking-tighter italic leading-none">
                  Order Receipt
                </h2>
                <p className="text-[10px] text-primary font-black uppercase tracking-[0.2em] mt-1">
                  Table {order.tableId?.tableNumber || "N/A"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 bg-background border border-border rounded-xl text-text-muted hover:text-primary transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-8 space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <DetailStat
                icon={<Calendar size={14} />}
                label="Received"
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

            <div className="space-y-3">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                Itemized Selections
              </p>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-background rounded-2xl border border-border space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary/5 text-primary text-[10px] font-black italic">
                        {item.quantity}x
                      </span>
                      <span className="text-sm font-black text-foreground">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-sm font-black text-foreground italic">
                      ₹{item.total}
                    </span>
                  </div>

                  {/* Customization Details */}
                  {item.customizations && item.customizations.length > 0 && (
                    <div className="ml-12 flex flex-wrap gap-1">
                      {item.customizations.map((cust, ci) => (
                        cust.selected && cust.selected.map((sel, si) => (
                          <span
                            key={`${ci}-${si}`}
                            className="text-[8px] font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full uppercase tracking-wider"
                          >
                            {sel.name}{sel.extraPrice > 0 && ` +₹${sel.extraPrice}`}
                          </span>
                        ))
                      ))}
                    </div>
                  )}

                  {/* Special Instructions */}
                  {item.specialInstructions && (
                    <div className="ml-12 flex items-start gap-1.5">
                      <MessageSquare size={10} className="text-accent mt-0.5 shrink-0" />
                      <p className="text-[10px] text-accent italic font-bold leading-tight">
                        {item.specialInstructions}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-end pt-6 border-t border-dashed border-border">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">
                  Total Payable
                </span>
                <Hash size={12} className="text-primary opacity-20" />
              </div>
              <div className="flex items-center gap-2 text-primary">
                <IndianRupee size={24} strokeWidth={3} />
                <span className="text-5xl font-display font-black tracking-tighter italic">
                  {order.totalAmount}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-background border-t border-border">
          <button
            onClick={handlePrint}
            className="w-full h-14 bg-card border border-border text-text-muted rounded-2xl font-black text-[10px] uppercase tracking-widest hover:text-primary hover:border-primary transition-all flex items-center justify-center gap-3 shadow-sm"
          >
            <Printer size={18} /> Print Kitchen Slip
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function DetailStat({icon, label, value}) {
  return (
    <div className="p-4 bg-background border border-border rounded-2xl flex items-center gap-3">
      <div className="text-secondary">{icon}</div>
      <div className="flex flex-col">
        <span className="text-[8px] font-black text-text-muted uppercase tracking-widest">
          {label}
        </span>
        <span className="text-xs font-bold text-foreground">{value}</span>
      </div>
    </div>
  );
}
