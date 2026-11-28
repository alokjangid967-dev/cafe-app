"use client";
import {useState, useEffect} from "react";
import {AnimatePresence} from "framer-motion";
import {RefreshCw, Utensils} from "lucide-react";
import {getOrders, updateOrderStatus} from "@/services/orderService";
import OrderDetailModal from "./OrderDetailModal";
import StatusConfirmModal from "./StatusConfirmModal";
import OrdersTable from "./OrdersTable";
import {useToast} from "@/components/Toast";

export default function OrdersManagement() {
  const {addToast} = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmData, setConfirmData] = useState(null);
  const [filterStatus, setFilterStatus] = useState("ALL");

  const fetchOrders = async () => {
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
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusConfirm = async () => {
    if (!confirmData) return;
    try {
      const token = localStorage.getItem("token");
      await updateOrderStatus(confirmData.id, {status: confirmData.nextStatus}, token);
      addToast(`Order updated to ${confirmData.nextStatus}`, "success");
      setConfirmData(null);
      fetchOrders();
    } catch (err) {
      addToast("Update failed", "error");
    }
  };

  const filteredOrders = filterStatus === "ALL" ? orders : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="w-full space-y-4 pb-10 px-4">
      {/* 🏛️ Fluid Responsive Header Section */}
      <header className="flex flex-col gap-5 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Utensils size={14} />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">
              Kitchen Control
            </span>
          </div>
          <h1 className="text-2xl font-display font-black tracking-tighter italic uppercase text-foreground sm:text-3xl md:text-4xl">
            Order Management
          </h1>
          <p className="text-xs font-medium italic text-text-muted">
            Live kitchen lifecycle management.
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full lg:w-auto">
          {/* 🛠️ Multi-line Wrap Filters for small screens */}
          <div className="flex flex-wrap items-center gap-1.5 bg-card p-1 rounded-2xl border border-border w-full justify-center sm:justify-start">
            {["ALL", "PLACED", "SERVED", "COMPLETED"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 rounded-xl text-[8px] font-black tracking-widest transition-all whitespace-nowrap active:scale-95 ${
                  filterStatus === s 
                    ? "bg-primary text-white shadow-lg" 
                    : "text-text-muted hover:text-primary"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            onClick={fetchOrders}
            className="flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card p-3 text-text-muted transition-all shadow-sm active:scale-95 hover:text-primary sm:w-14 sm:h-12 lg:self-end"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {/* 📋 Table part stays isolated */}
      <OrdersTable
        orders={filteredOrders}
        filterStatus={filterStatus}
        onViewOrder={setSelectedOrder}
        onStatusChange={(id, next) => setConfirmData({id, nextStatus: next})}
      />

      <AnimatePresence>
        {selectedOrder && <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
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