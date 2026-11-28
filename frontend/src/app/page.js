"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Coffee, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/owner");
    }
  }, [isAuthenticated, isLoading, router]);

  // Show a minimal loader while hydrating auth state
  if (isLoading || isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-secondary/20 border-t-primary rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-primary/40">
            <Coffee size={20} className="animate-pulse" />
          </div>
        </div>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] animate-pulse">
          Brewing Your Atelier...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-secondary/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 flex flex-col items-center gap-8 max-w-md"
      >
        <div className="w-24 h-24 rounded-[2.5rem] bg-card border border-border shadow-xl flex items-center justify-center">
          <Coffee className="text-primary" size={42} />
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-5xl md:text-6xl font-black text-foreground tracking-tighter uppercase italic leading-none">
            Cafe<span className="text-primary">Flow</span>
          </h1>
          <p className="text-text-muted text-sm font-black uppercase tracking-[0.3em]">
            Premium QR Ordering System
          </p>
        </div>

        <p className="text-text-muted text-sm max-w-xs leading-relaxed">
          The modern QR-based ordering system for cafes. Boost efficiency and delight your customers.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
          <Link
            href="/login"
            className="btn-primary flex-1 text-center py-4 rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20"
          >
            Owner Login
          </Link>
          <Link
            href="/register"
            className="flex-1 text-center py-4 rounded-2xl text-sm font-black uppercase tracking-widest border border-border text-foreground hover:border-primary/40 hover:bg-card transition-all"
          >
            Register Cafe
          </Link>
        </div>
      </motion.div>
    </div>
  );
}