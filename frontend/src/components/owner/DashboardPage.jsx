"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Clock,
  TrendingUp,
  Utensils,
  Loader2,
  Calendar,
  ArrowUpRight,
  Coffee,
  Table as TableIcon,
  Layers,
  UtensilsCrossed,
} from "lucide-react";
import { getDashboardStats } from "@/services/dashboardService";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await getDashboardStats(token);
        setStats(response.data);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-primary" size={28} />
        <p className="text-xs font-medium text-text-muted">Loading cafe overview...</p>
      </div>
    );
  }

  const { overview, inventory, recentOrders } = stats;

  const quickLinks = [
    { label: "Orders", href: "/owner/orders", icon: <ShoppingBag size={15} /> },
    { label: "Menu", href: "/owner/menu", icon: <UtensilsCrossed size={15} /> },
    { label: "Tables", href: "/owner/tables", icon: <TableIcon size={15} /> },
    { label: "Categories", href: "/owner/category", icon: <Layers size={15} /> },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full space-y-5 pb-8"
    >
      {/* Compact Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
            Dashboard
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Monitor today&apos;s revenue, live orders, and table activity.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-card border border-border rounded-xl shadow-xs self-start sm:self-auto">
          <Calendar size={14} className="text-primary" />
          <span className="text-xs font-medium text-foreground">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </header>

      {/* 4 Compact Stat Boxes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatTile
          icon={<IndianRupee size={17} />}
          label="Today's Revenue"
          value={overview.todayRevenue}
          bgColor="bg-primary/10"
          iconColor="text-primary"
          isCurrency
          delay={0}
        />
        <StatTile
          icon={<ShoppingBag size={17} />}
          label="Today's Orders"
          value={overview.todayOrders}
          bgColor="bg-secondary/20"
          iconColor="text-primary"
          delay={0.04}
        />
        <StatTile
          icon={<Users size={17} />}
          label="Occupied Tables"
          value={`${overview.activeTables}`}
          bgColor="bg-success/10"
          iconColor="text-success"
          pulse={overview.activeTables > 0}
          delay={0.08}
        />
        <StatTile
          icon={<Clock size={17} />}
          label="Pending Orders"
          value={overview.pendingOrders}
          bgColor="bg-accent/10"
          iconColor="text-accent"
          delay={0.12}
        />
      </div>

      {/* Main Content Bento Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Recent Orders Table Box */}
        <div className="xl:col-span-2 glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-card">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <TrendingUp size={14} />
              </div>
              <h2 className="text-sm font-display font-semibold text-foreground">
                Recent Orders
              </h2>
            </div>
            <button
              onClick={() => router.push("/owner/orders")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover bg-primary/8 hover:bg-primary/12 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="overflow-x-auto">
            {recentOrders.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-background/70 text-[11px] font-semibold text-text-muted border-b border-border">
                  <tr>
                    <th className="px-5 py-3">Order ID</th>
                    <th className="px-5 py-3">Items</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="hover:bg-card-soft/50 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-[11px] font-medium text-foreground bg-background border border-border px-2 py-0.5 rounded-md">
                          #{order._id?.slice(-6).toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-foreground">
                        {order.items?.length || 0}{" "}
                        <span className="text-text-muted">
                          {order.items?.length === 1 ? "item" : "items"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-primary">
                        ₹{order.totalAmount}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right text-text-muted">
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-background border border-border flex items-center justify-center text-text-muted mb-3">
                  <Coffee size={22} />
                </div>
                <p className="text-xs font-semibold text-foreground">No orders today</p>
                <p className="text-[11px] text-text-muted mt-0.5">
                  New orders will appear here in real time.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Small Boxes */}
        <div className="space-y-4">
          {/* Active Menu Card */}
          <div className="bg-primary p-5 rounded-2xl shadow-sm text-white relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 pointer-events-none">
              <Utensils size={110} />
            </div>
            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-white/75">
                  Active Menu Items
                </span>
                <span className="text-[11px] font-semibold bg-white/15 px-2 py-0.5 rounded-md">
                  Digital Menu
                </span>
              </div>
              <p className="text-3xl font-display font-bold leading-none">
                {inventory.totalItems}
              </p>
              <p className="text-xs text-white/80 leading-relaxed">
                Items currently published for guest QR ordering.
              </p>
              <button
                onClick={() => router.push("/owner/menu")}
                className="w-full py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                Manage Menu Items
              </button>
            </div>
          </div>

          {/* Performance Metrics Box */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-xs font-display font-semibold text-foreground">
              Floor & Order Pulse
            </h3>
            <div className="space-y-3.5">
              <ProgressItem
                label="Table Occupancy"
                percentage={Math.min(100, (overview.activeTables / 20) * 100)}
                color="bg-secondary"
              />
              <ProgressItem
                label="Order Activity"
                percentage={stats.recentOrders.length > 0 ? 85 : 0}
                color="bg-primary"
              />
            </div>
          </div>

          {/* Quick Navigation Small Boxes */}
          <div className="glass-card p-4 space-y-3">
            <h3 className="text-xs font-display font-semibold text-foreground">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {quickLinks.map((q) => (
                <button
                  key={q.href}
                  onClick={() => router.push(q.href)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-background border border-border hover:border-primary/40 hover:bg-card-soft/60 text-xs font-medium text-foreground transition-all cursor-pointer"
                >
                  <span className="text-primary">{q.icon}</span>
                  <span>{q.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatTile({ icon, label, value, bgColor, iconColor, isCurrency, pulse, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay }}
      className="glass-card p-4 flex items-center justify-between gap-3 group"
    >
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-text-muted truncate">{label}</p>
        <div className="flex items-center gap-2 mt-1">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground leading-none">
            {isCurrency ? `₹${value}` : value}
          </h2>
          {pulse && <span className="w-2 h-2 rounded-full bg-success animate-pulse shrink-0" />}
        </div>
      </div>
      <div
        className={`w-10 h-10 rounded-xl ${bgColor} ${iconColor} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
      >
        {icon}
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const styles =
    status === "COMPLETED"
      ? "bg-success/10 text-success border-success/20"
      : status === "SERVED"
      ? "bg-info/10 text-info border-info/20"
      : "bg-accent/10 text-accent border-accent/20";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles}`}>
      {status}
    </span>
  );
}

function ProgressItem({ label, percentage, color }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px] font-medium text-text-muted">
        <span>{label}</span>
        <span className="text-foreground font-semibold">{Math.round(percentage)}%</span>
      </div>
      <div className="h-1.5 w-full bg-background border border-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
    </div>
  );
}
