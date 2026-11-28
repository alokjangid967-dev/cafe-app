"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Hash, Check } from "lucide-react";
import { createTable, updateTable } from "@/services/tableService";
import { useToast } from "@/components/Toast";

export default function TableForm({ table, onClose, refresh }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tableNumber: table?.tableNumber || "",
    status: table?.status || "AVAILABLE",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      if (table) {
        await updateTable(table._id, formData, token);
        addToast(`Table ${formData.tableNumber} updated.`, "success");
      } else {
        await createTable({ tableNumber: formData.tableNumber }, token);
        addToast(`Table ${formData.tableNumber} registered.`, "success");
      }
      refresh();
      onClose();
    } catch (err) {
      addToast(err.message || "Operation failed.", "error");
    } finally {
      setLoading(false);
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
        className="bg-card border border-border w-full max-w-sm z-10 rounded-2xl p-6 shadow-xl relative"
      >
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Hash size={17} />
            </div>
            <div>
              <h2 className="text-base font-display font-bold text-foreground">
                {table ? "Update Table" : "Add Table"}
              </h2>
              <p className="text-[11px] text-text-muted">Floor seating number</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-background hover:bg-card-soft border border-border rounded-lg text-text-muted flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground block">
              Table Number
            </label>
            <input
              type="number"
              required
              value={formData.tableNumber}
              onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
              className="w-full h-11 bg-background border border-border rounded-xl px-3.5 text-base font-display font-bold text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-primary/10 transition-all"
              placeholder="01"
            />
          </div>

          {table && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground block">
                Occupancy Status
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {["AVAILABLE", "OCCUPIED"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFormData({ ...formData, status: s })}
                    className={`h-10 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      formData.status === s
                        ? "bg-primary border-primary text-white shadow-xs"
                        : "bg-background border-border text-text-muted hover:border-primary/40"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full h-11 text-xs rounded-xl mt-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                <Check size={15} />
                <span>{table ? "Save Changes" : "Create Table"}</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
