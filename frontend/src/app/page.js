"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Coffee, QrCode, ShoppingBag, BarChart3, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/owner");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-center">
          <Coffee size={20} className="text-primary animate-pulse" />
        </div>
        <p className="text-xs font-medium text-text-muted">Brewing your workspace...</p>
      </div>
    );
  }

  const features = [
    { icon: <QrCode size={15} />, title: "Table QR Menus", desc: "Instant scan & browse" },
    { icon: <ShoppingBag size={15} />, title: "Live Order Feed", desc: "Real-time kitchen sync" },
    { icon: <BarChart3 size={15} />, title: "Daily Insights", desc: "Revenue & table flow" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-5 relative overflow-hidden">
      {/* Subtle warm radial accents */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/6 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-secondary/12 blur-3xl rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="z-10 w-full max-w-lg space-y-5"
      >
        {/* Main Compact Hero Box */}
        <div className="bg-card border border-border rounded-3xl p-7 sm:p-9 shadow-[0_10px_40px_rgba(139,94,60,0.07)] text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card-soft border border-border text-primary text-[11px] font-semibold">
            <Sparkles size={12} />
            <span>QR Ordering & Cafe Suite</span>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/15 flex items-center justify-center text-primary">
              <Coffee size={26} />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
                Cafe<span className="text-primary">Flow</span>
              </h1>
              <p className="text-sm text-text-muted mt-1.5 max-w-sm mx-auto leading-relaxed">
                A calm, modern workspace for QR table ordering, live kitchen tickets, and cafe management.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link
              href="/login"
              className="btn-primary flex-1 h-11 text-sm rounded-xl"
            >
              <span>Owner Login</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/register"
              className="flex-1 h-11 rounded-xl text-sm font-semibold border border-border bg-background text-foreground hover:bg-card-soft hover:border-primary/30 transition-all flex items-center justify-center"
            >
              Register Cafe
            </Link>
          </div>
        </div>

        {/* 3 Small Feature Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {features.map((f, idx) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.1 + idx * 0.05 }}
              className="bg-card border border-border rounded-2xl p-3.5 flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 shadow-xs"
            >
              <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                {f.icon}
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-foreground">{f.title}</p>
                <p className="text-[11px] text-text-muted">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
