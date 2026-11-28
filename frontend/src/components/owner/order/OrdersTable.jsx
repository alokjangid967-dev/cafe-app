"use client";
import { Eye, Coffee } from "lucide-react";

export default function OrdersTable({
  orders,
  filterStatus,
  onViewOrder,
  onStatusChange,
}) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-background/80 text-[11px] font-semibold text-text-muted border-b border-border">
            <tr>
              <th className="px-5 py-3">Order ID</th>
              <th className="px-5 py-3">Table</th>
              <th className="px-5 py-3">Items</th>
              <th className="px-5 py-3 hidden md:table-cell">Amount</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-xs">
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr
                  key={order._id}
                  className="hover:bg-card-soft/50 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-[11px] font-medium text-foreground bg-background border border-border px-2 py-0.5 rounded-md">
                      #{order._id?.slice(-6).toUpperCase()}
                    </span>
                  </td>

                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center justify-center min-w-[2rem] h-7 px-2 rounded-lg bg-primary/10 text-primary font-display font-bold text-xs">
                      T{order.tableId?.tableNumber || "?"}
                    </span>
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="hidden sm:flex -space-x-2 shrink-0">
                        {order.items.slice(0, 2).map((item, i) => (
                          <div
                            key={i}
                            className="w-7 h-7 rounded-lg border border-card bg-background overflow-hidden shadow-xs"
                          >
                            <img
                              src={
                                item.menuItemId?.images?.[0] ||
                                "/placeholder-food.jpg"
                              }
                              className="w-full h-full object-cover"
                              alt={item.name}
                            />
                          </div>
                        ))}
                      </div>
                      <span className="font-medium text-foreground">
                        {order.items?.length || 0}{" "}
                        <span className="text-text-muted">
                          {order.items?.length === 1 ? "item" : "items"}
                        </span>
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-3.5 font-semibold text-primary hidden md:table-cell">
                    ₹{order.totalAmount}
                  </td>

                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        order.status === "COMPLETED"
                          ? "bg-success/10 border-success/20 text-success"
                          : order.status === "SERVED"
                          ? "bg-info/10 border-info/20 text-info"
                          : "bg-accent/10 border-accent/20 text-accent"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <StatusActionButton
                        status={order.status}
                        onClick={(next) => onStatusChange(order._id, next)}
                      />
                      <button
                        onClick={() => onViewOrder(order)}
                        title="View Order Receipt"
                        className="w-8 h-8 bg-background border border-border rounded-lg text-text-muted hover:text-primary hover:border-primary/40 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-16">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-2xl bg-background border border-border flex items-center justify-center text-text-muted mb-3">
                      <Coffee size={22} />
                    </div>
                    <p className="text-xs font-semibold text-foreground">
                      No {filterStatus !== "ALL" ? filterStatus.toLowerCase() : ""}{" "}
                      orders found
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5">
                      Orders placed from table QR menus will appear here.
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

function StatusActionButton({ status, onClick }) {
  if (status === "COMPLETED") return null;
  const isPlaced = status === "PLACED";
  const theme = isPlaced
    ? "bg-primary/10 text-primary border-primary/25 hover:bg-primary hover:text-white"
    : "bg-success/10 text-success border-success/25 hover:bg-success hover:text-white";

  return (
    <button
      onClick={() => onClick(isPlaced ? "SERVED" : "COMPLETED")}
      className={`h-8 px-3 rounded-lg border text-[11px] font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${theme}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      <span>{isPlaced ? "Mark Served" : "Complete"}</span>
    </button>
  );
}
