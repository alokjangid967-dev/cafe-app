"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Table as TableIcon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Layers,
  UserCircle,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { logout, reset } from "@/redux/authSlice";

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/owner" },
  { id: "orders", label: "Orders", icon: ShoppingBag, href: "/owner/orders" },
  { id: "menu", label: "Menu Items", icon: UtensilsCrossed, href: "/owner/menu" },
  { id: "tables", label: "Tables", icon: TableIcon, href: "/owner/tables" },
  { id: "category", label: "Categories", icon: Layers, href: "/owner/category" },
  { id: "profile", label: "Profile", icon: UserCircle, href: "/owner/profile" },
];

export default function Sidebar({ isOpen, setSidebarOpen }) {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const router = useRouter();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(reset());
    router.push("/login");
  };

  const handleNavClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-xs z-[55] md:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-card border-r border-border z-[60] flex flex-col transition-all duration-200 shadow-lg md:shadow-none ${
          isOpen
            ? "translate-x-0 w-[240px]"
            : "-translate-x-full md:translate-x-0 w-[240px] md:w-[72px]"
        }`}
      >
        {/* Desktop Collapse Button */}
        <button
          onClick={() => setSidebarOpen(!isOpen)}
          aria-label="Toggle Sidebar"
          className="hidden md:flex absolute top-5 right-0 translate-x-1/2 w-6 h-6 bg-card border border-border rounded-full items-center justify-center text-text-muted hover:text-primary hover:border-primary/40 shadow-xs z-[70] transition-colors cursor-pointer"
        >
          {isOpen ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
        </button>

        {/* Navigation Links */}
        <div className="flex-1 py-5 px-3 overflow-y-auto no-scrollbar">
          <nav className="space-y-1.5">
            {MENU_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={handleNavClick}
                  title={!isOpen ? item.label : undefined}
                  className={`flex items-center h-10 rounded-xl transition-all duration-150 ${
                    isOpen ? "px-3 gap-3" : "px-3 gap-3 md:justify-center md:px-0"
                  } ${
                    isActive
                      ? "bg-primary text-white shadow-sm shadow-primary/20"
                      : "text-text-muted hover:bg-card-soft hover:text-foreground"
                  }`}
                >
                  <Icon size={17} className="shrink-0" />
                  <span
                    className={`text-xs font-semibold whitespace-nowrap transition-opacity duration-150 ${
                      isOpen ? "opacity-100" : "opacity-100 md:hidden"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Sign Out */}
        <div className="p-3 border-t border-border bg-background/50">
          <button
            onClick={handleLogout}
            title={!isOpen ? "Sign Out" : undefined}
            className={`flex items-center h-10 w-full rounded-xl text-error hover:bg-error/8 transition-colors cursor-pointer ${
              isOpen ? "px-3 gap-3" : "px-3 gap-3 md:justify-center md:px-0"
            }`}
          >
            <LogOut size={17} className="shrink-0" />
            <span className={`text-xs font-semibold ${isOpen ? "" : "md:hidden"}`}>
              Sign Out
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
