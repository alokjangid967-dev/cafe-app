"use client";
import {useState, useEffect} from "react";
import {motion} from "framer-motion";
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
  Hash,
} from "lucide-react";
import {getDashboardStats} from "@/services/dashboardService";
import {useRouter} from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await getDashboardStats(token);
        console.log("response", response);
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
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-primary" size={40} />
        <p className="text-xs font-black text-primary uppercase tracking-[0.3em]">
          Loading Cafe Stats...
        </p>
      </div>
    );
  }

  const {overview, inventory, recentOrders} = stats;

  return (
    <div className="w-full space-y-4 pb-10">
      {/* 1. Cafe Branding Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          {/* <div className="flex items-center gap-2 text-primary">
            <Coffee size={18} />
            <span className="text-[11px] font-black uppercase tracking-[0.2em]">
              Cafe Management System
            </span>
          </div> */}
          <h1 className="text-4xl font-display font-black text-foreground tracking-tighter">
            Admin Dashboard
          </h1>
          <p className="text-text-muted text-sm font-medium">
            Monitor your cafe's daily performance and live orders.
          </p>
        </div>

        <div className="flex items-center gap-3 px-6 py-3 bg-white border-2 border-border rounded-2xl shadow-sm">
          <Calendar size={16} className="text-secondary" />
          <span className="text-xs font-bold text-foreground">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </header>

      {/* 2. Vibrant Metric Grid - Using All Theme Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          icon={<IndianRupee size={20} />}
          label="Total Revenue"
          value={overview.todayRevenue}
          bgColor="bg-primary/5"
          iconColor="text-primary"
          isCurrency
        />
        <StatTile
          icon={<ShoppingBag size={20} />}
          label="Today's Orders"
          value={overview.todayOrders}
          bgColor="bg-secondary/10"
          iconColor="text-secondary"
        />
        <StatTile
          icon={<Users size={20} />}
          label="Occupied Tables"
          value={`${overview.activeTables}`}
          bgColor="bg-success/10"
          iconColor="text-success"
          pulse={overview.activeTables > 0}
        />
        <StatTile
          icon={<Clock size={20} />}
          label="Pending Orders"
          value={overview.pendingOrders}
          bgColor="bg-accent/10"
          iconColor="text-accent"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* 3. Live Order Feed - Professional Cafe Table */}
        <div className="xl:col-span-2 glass-card overflow-hidden shadow-md">
          <div className="p-6 border-b border-border flex items-center justify-between bg-white">
            <h3 className="text-sm font-black text-primary uppercase tracking-widest flex items-center gap-2">
              <TrendingUp size={18} /> Recent Orders
            </h3>
            <button
              onClick={() => router.push("/owner/orders")}
              className="btn-primary py-2 px-4 text-[10px] uppercase"
            >
              View All Orders
            </button>
          </div>

          <div className="overflow-x-auto">
            {recentOrders.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-background text-[10px] font-black text-text-muted uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    {/* New Column for Item Count */}
                    <th className="px-6 py-4">Items</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="hover:bg-card-soft transition-colors group"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <Hash size={12} className="text-secondary" />
                          <span className="font-bold text-xs text-foreground">
                            {order._id}
                          </span>
                        </div>
                      </td>
                      {/* Displaying the total count of items in the order */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-foreground">
                            {order.items?.length || 0}
                          </span>
                          <span className="text-[10px] font-medium text-text-muted uppercase tracking-tighter">
                            {order.items?.length === 1 ? "Qty" : "Qty"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 font-black text-sm text-primary">
                        ₹{order.totalAmount}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter border-2 ${
                            order.status === "COMPLETED"
                              ? "bg-success/5 border-success/20 text-success"
                              : "bg-accent/5 border-accent/20 text-accent"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right text-xs text-text-muted font-medium">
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
              <div className="flex flex-col items-center justify-center py-24">
                <Coffee size={48} className="text-border mb-4" />
                <p className="text-sm font-bold text-text-muted uppercase">
                  No orders found for today.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 4. Cafe Inventory & Performance Summary */}
        <div className="space-y-6">
          <div className="bg-primary p-8 rounded-[2rem] shadow-xl text-white relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 opacity-10 rotate-12">
              <Utensils size={160} />
            </div>
            <div className="relative z-10">
              <p className="text-[11px] font-black text-white/60 uppercase tracking-widest mb-2">
                Menu Items
              </p>
              <h4 className="text-5xl font-display font-black mb-4">
                {inventory.totalItems}
              </h4>
              <p className="text-xs text-white/80 leading-relaxed mb-6 font-medium">
                You currently have {inventory.totalItems} active items in your
                digital menu.
              </p>
              <button
                onClick={() => router.push("/owner/menu")}
                className="w-full py-3 bg-accent hover:bg-accent-hover text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all"
              >
                Manage Menu Items
              </button>
            </div>
          </div>

          {/* Table Occupancy Progress */}
          <div className="glass-card p-8 shadow-md">
            <h3 className="text-[11px] font-black text-primary uppercase tracking-widest mb-6">
              Real-time Stats
            </h3>
            <div className="space-y-6">
              <ProgressItem
                label="Table Occupancy"
                percentage={(overview.activeTables / 20) * 100}
                color="bg-secondary"
              />
              <ProgressItem
                label="Order Performance"
                percentage={stats.recentOrders.length > 0 ? 85 : 0}
                color="bg-primary"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatTile({icon, label, value, bgColor, iconColor, isCurrency, pulse}) {
  return (
    <div className="glass-card p-3 flex flex-col gap-4 shadow-sm group hover:border-primary/50">
      <div
        className={`w-12 h-12 rounded-2xl ${bgColor} ${iconColor} flex items-center justify-center group-hover:scale-110 transition-transform`}
      >
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">
          {label}
        </p>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-display font-black text-foreground">
            {isCurrency ? `₹${value}` : value}
          </h2>
          {pulse && (
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}

function ProgressItem({label, percentage, color}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase tracking-widest">
        <span>{label}</span>
        <span className="text-foreground">{Math.round(percentage)}%</span>
      </div>
      <div className="h-2 w-full bg-background border border-border rounded-full overflow-hidden">
        <motion.div
          initial={{width: 0}}
          animate={{width: `${percentage}%`}}
          transition={{duration: 1.2, ease: "easeOut"}}
          className={`h-full ${color} rounded-full`}
        />
      </div>
    </div>
  );
}
