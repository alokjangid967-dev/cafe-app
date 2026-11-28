"use client";
import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { getOrders, updateOrderStatus } from "@/services/orderService";
import OrderDetailModal from "./OrderDetailModal";
import StatusConfirmModal from "./StatusConfirmModal";
import OrdersTable from "./OrdersTable";
import { useToast } from "@/components/Toast";

export default function OrdersManagement() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmData, setConfirmData] = useState(null);
  const [filterStatus, setFilterStatus] = useState("ALL");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await getOrders(token);
      setOrders(response.data);
    } catch (err) {
      addToast("Failed to sync orders", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchOrders();
    const handleRefresh = () => fetchOrders();
    window.addEventListener("REFRESH_ORDERS", handleRefresh);
    return () => window.removeEventListener("REFRESH_ORDERS", handleRefresh);
  }, [fetchOrders]);

  const handleStatusConfirm = async () => {
    if (!confirmData) return;
    try {
      const token = localStorage.getItem("token");
      await updateOrderStatus(
        confirmData.id,
        { status: confirmData.nextStatus },
        token
      );
      addToast(`Order updated to ${confirmData.nextStatus}`, "success");
      setConfirmData(null);
      fetchOrders();
    } catch (err) {
      addToast("Update failed", "error");
    }
  };

  const filteredOrders =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="w-full space-y-5 pb-8">
      {/* Compact Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
              Orders
            </h1>
            <span className="text-[11px] font-semibold bg-card border border-border text-text-muted px-2.5 py-0.5 rounded-full">
              {filteredOrders.length}
            </span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Track incoming table orders and kitchen status in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-card p-1 rounded-xl border border-border">
            {["ALL", "PLACED", "SERVED", "COMPLETED"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  filterStatus === s
                    ? "bg-primary text-white shadow-xs"
                    : "text-text-muted hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            onClick={fetchOrders}
            title="Refresh Orders"
            className="w-10 h-10 flex items-center justify-center rounded-xl border border-border bg-card text-text-muted hover:text-primary hover:border-primary/40 transition-all cursor-pointer"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <OrdersTable
        orders={filteredOrders}
        filterStatus={filterStatus}
        onViewOrder={setSelectedOrder}
        onStatusChange={(id, next) => setConfirmData({ id, nextStatus: next })}
      />

      <AnimatePresence>
        {selectedOrder && (
          <OrderDetailModal
            order={selectedOrder}
            onClose={() => setSelectedOrder(null)}
          />
        )}
        {confirmData && (
          <StatusConfirmModal
            orderId={confirmData.id}
            nextStatus={confirmData.nextStatus}
            onConfirm={handleStatusConfirm}
            onClose={() => setConfirmData(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
