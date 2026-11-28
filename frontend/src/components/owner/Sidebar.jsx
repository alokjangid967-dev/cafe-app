"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, ShoppingBag, UtensilsCrossed,
  Table as TableIcon, LogOut, ChevronLeft, ChevronRight, Coffee,
  Layers
} from "lucide-react";
import { useDispatch } from "react-redux";
import { logout, reset } from "@/redux/authSlice";

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} />, href: "/owner" },
  { id: "orders", label: "Orders", icon: <ShoppingBag size={20} />, href: "/owner/orders" },
  { id: "menu", label: "Menu Management", icon: <UtensilsCrossed size={20} />, href: "/owner/menu" },
  { id: "tables", label: "Tables", icon: <TableIcon size={20} />, href: "/owner/tables" },
  { id: "category", label: "Category", icon: <Layers size={20} />, href: "/owner/category" },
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

  // Close sidebar on mobile after clicking a link
  const handleNavClick = () => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-[60] md:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        // Responsive Motion: Slides on Mobile, Resizes on Desktop
        animate={{ 
          x: typeof window !== 'undefined' && window.innerWidth < 768 ? (isOpen ? 0 : -300) : 0,
          width: isOpen ? 280 : 80 
        }}
        transition={{ type: "spring", stiffness: 260, damping: 25 }}
        className="fixed left-0 top-20 h-[calc(100vh-5rem)] bg-card border-r border-border z-[60] flex flex-col shadow-xl md:shadow-sm"
      >
        {/* Desktop-Only Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!isOpen)}
          className="hidden md:flex absolute top-6 right-0 translate-x-1/2 w-8 h-8 bg-primary rounded-full items-center justify-center border-4 border-background text-white shadow-lg z-[70] hover:scale-110 transition-all cursor-pointer"
        >
          {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        <div className="flex-1 py-8 flex flex-col">
          <nav className="flex-1 px-4 space-y-3">
            {MENU_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.id} href={item.href} onClick={handleNavClick}>
                  <motion.div
                    className={`relative flex items-center h-14 rounded-2xl transition-all duration-300 ${
                      isActive ? "bg-primary text-white shadow-md shadow-primary/20" : "text-text-muted hover:bg-card-soft hover:text-primary"
                    }`}
                  >
                    {/* Icon rail hidden on mobile for cleaner look */}
                    <div className="w-[54px] shrink-0 hidden md:flex items-center justify-center">
                       {item.icon}
                    </div>

                    <AnimatePresence>
                      {(isOpen || (typeof window !== 'undefined' && window.innerWidth < 768)) && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                          className="text-sm font-bold tracking-tight whitespace-nowrap ml-4 md:ml-0"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-border bg-card-soft/30">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-error hover:bg-error/5 rounded-2xl transition-all h-12 w-full px-4"
          >
            <LogOut size={20} className="shrink-0" />
            {(isOpen || (typeof window !== 'undefined' && window.innerWidth < 768)) && (
              <span className="text-sm font-bold">Sign Out</span>
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
}