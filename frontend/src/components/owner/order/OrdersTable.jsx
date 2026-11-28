"use client";
import { motion } from "framer-motion";
import { Hash, Eye, Utensils, IndianRupee, Coffee } from "lucide-react";

export default function OrdersTable({ orders, filterStatus, onViewOrder, onStatusChange }) {
  return (
    <div className="glass-card overflow-hidden shadow-md border-border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          {/* Responsive Header: Matching Dashboard Column Styles */}
          <thead className="bg-background text-[10px] font-black text-text-muted uppercase tracking-widest border-b border-border">
            <tr>
              <th className="px-6 py-4">Ref No.</th>
              <th className="px-6 py-4 hidden sm:table-cell">Table</th>
              <th className="px-6 py-4">Items</th>
              <th className="px-6 py-4 hidden lg:table-cell">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order._id} className="hover:bg-card-soft transition-colors group">
                  {/* Ref No Column */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Hash size={12} className="text-secondary" />
                      <span className="font-bold text-xs text-foreground uppercase tracking-tighter">
                        {order._id}
                      </span>
                    </div>
                  </td>

                  {/* Table Column - Hidden on smallest mobile */}
                  <td className="px-6 py-5 hidden sm:table-cell">
                    <div className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-background border border-border">
                      <span className="text-sm font-display font-black text-primary italic leading-none">
                        {order.tableId?.tableNumber || "?"}
                      </span>
                    </div>
                  </td>

                  {/* Items Count Column */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                       {/* Compact Stacked Images */}
                       <div className="hidden md:flex -space-x-3 shrink-0">
                        {order.items.slice(0, 2).map((item, i) => (
                          <div key={i} className="w-8 h-8 rounded-lg border-2 border-white bg-background overflow-hidden shadow-sm">
                            <img
                              src={item.menuItemId?.images?.[0] || "/placeholder-food.jpg"}
                              className="w-full h-full object-cover"
                              alt={item.name}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-xs text-foreground">
                          {order.items?.length || 0}
                        </span>
                        <span className="text-[8px] font-medium text-text-muted uppercase tracking-tighter">
                          Qty
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Amount Column */}
                  <td className="px-6 py-5 font-black text-sm text-primary hidden lg:table-cell">
                    ₹{order.totalAmount}
                  </td>

                  {/* Status Column */}
                  <td className="px-6 py-5">
                    <span className={`text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter border-2 ${
                      order.status === "COMPLETED"
                        ? "bg-success/5 border-success/20 text-success"
                        : "bg-accent/5 border-accent/20 text-accent"
                    }`}>
                      {order.status}
                    </span>
                  </td>

                  {/* Responsive Actions */}
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 sm:gap-3">
                      <div className="hidden sm:block">
                        <StatusActionButton
                          status={order.status}
                          onClick={(next) => onStatusChange(order._id, next)}
                        />
                      </div>
                      <button
                        onClick={() => onViewOrder(order)}
                        className="p-2.5 bg-background border border-border rounded-xl text-text-muted hover:text-primary transition-all shadow-sm active:scale-90"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              /* Empty State */
              <tr>
                <td colSpan="6" className="py-24">
                  <div className="flex flex-col items-center justify-center text-center">
                    <Coffee size={48} className="text-border mb-4" />
                    <p className="text-sm font-bold text-text-muted uppercase">
                      No active {filterStatus !== "ALL" ? filterStatus : ""} orders found.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Compact Status Button for Table integration
function StatusActionButton({ status, onClick }) {
  if (status === "COMPLETED") return null;
  const isPlaced = status === "PLACED";
  const theme = isPlaced
    ? "bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary hover:text-white"
    : "bg-success/10 text-success border-success/20 hover:bg-success hover:text-white";

  return (
    <button
      onClick={() => onClick(isPlaced ? "SERVED" : "COMPLETED")}
      className={`h-8 px-4 rounded-full border text-[8px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2 shrink-0 ${theme}`}
    >
      <span className="w-1 h-1 rounded-full bg-current animate-pulse" />
      {isPlaced ? "Serve" : "Complete"}
    </button>
  );
}