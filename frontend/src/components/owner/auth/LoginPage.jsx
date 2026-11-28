"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  ArrowRight,
  Coffee,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { login, reset } from "@/redux/authSlice";
import { useToast } from "@/components/Toast";

export default function LoginPage() {
  const { addToast } = useToast();
  const router = useRouter();
  const dispatch = useDispatch();
  const { isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  const [formData, setFormData] = useState({ email: "", password: "" });

  useEffect(() => {
    if (isError && message) {
      addToast(message, "error");
      dispatch(reset());
    }
    if (isSuccess) {
      router.push("/owner");
      dispatch(reset());
    }
  }, [isError, isSuccess, message, router, dispatch, addToast]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(formData));
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/6 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-secondary/12 blur-3xl rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="z-10 w-full max-w-[400px] space-y-5"
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft size={14} /> Back
          </Link>
          <span className="text-[11px] font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
            Owner Terminal
          </span>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6 sm:p-7 shadow-[0_10px_40px_rgba(139,94,60,0.07)] space-y-6">
          {/* Compact Branding */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/15 flex items-center justify-center text-primary shrink-0">
              <Coffee size={22} />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-foreground tracking-tight">
                Sign in to Cafe<span className="text-primary">Flow</span>
              </h1>
              <p className="text-xs text-text-muted">Manage orders, menu, and tables</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-3 rounded-xl bg-error/8 border border-error/20 text-error flex items-center gap-2.5 text-xs font-medium"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{message}</span>
              </motion.div>
            )}

            {isSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-3 rounded-xl bg-success/8 border border-success/20 text-success flex items-center gap-2.5 text-xs font-medium"
              >
                <ShieldCheck size={15} className="shrink-0" />
                <span>Identity authorized</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground ml-0.5 block">
                Email address
              </label>
              <div className="relative group">
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
                  size={16}
                />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-11 bg-background border border-border rounded-xl pl-10 pr-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-primary/10 transition-all placeholder:text-text-muted/60"
                  placeholder="admin@cafe.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground ml-0.5 block">
                Password
              </label>
              <div className="relative group">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
                  size={16}
                />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full h-11 bg-background border border-border rounded-xl pl-10 pr-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-primary/10 transition-all placeholder:text-text-muted/60"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary h-11 text-sm rounded-xl mt-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-border text-center">
            <p className="text-xs text-text-muted">
              New cafe?{" "}
              <Link href="/register" className="text-primary font-semibold hover:underline">
                Register your cafe
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
