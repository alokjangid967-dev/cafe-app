"use client";
import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {motion, AnimatePresence} from "framer-motion";
import {
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  ArrowRight,
  Coffee,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import {useDispatch, useSelector} from "react-redux";
import {login, reset} from "@/redux/authSlice";
import {useToast} from "@/components/Toast";

export default function LoginPage() {
  const {addToast} = useToast();
  const router = useRouter();
  const dispatch = useDispatch();
  const {user, isLoading, isError, isSuccess, message} = useSelector(
    (state) => state.auth,
  );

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

  const [formData, setFormData] = useState({email: "", password: ""});

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden selection:bg-primary/20">
      {/* 🏛️ Boutique Visual Identity: Premium Background Accents */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-secondary/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{opacity: 0, y: 20}}
        animate={{opacity: 1, y: 0}}
        className="z-10 w-full max-w-[450px]"
      >
        {/* Branding Area: Elegant Café Identity */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] bg-card border border-border shadow-xl mb-6 relative group transition-transform hover:rotate-6">
            <div className="absolute inset-0 bg-primary/10 blur-xl group-hover:bg-primary/20 transition-all rounded-[2.5rem]" />
            <Coffee className="text-primary relative z-10" size={42} />
          </div>
          <h1 className="text-4xl font-display font-black text-foreground tracking-tighter uppercase italic leading-none">
            Cafe<span className="text-primary">Flow</span>
          </h1>
          <p className="text-text-muted mt-3 font-black text-[10px] uppercase tracking-[0.4em] italic">
            Management Terminal
          </p>
        </div>

        {/* Login Card: Artisanal Glassmorphism Style */}
        <div className="bg-card border border-border rounded-[3rem] p-8 md:p-12 shadow-[0_20px_60px_rgba(111,78,55,0.1)] relative overflow-hidden">
          {/* Subtle Ambient Glow inside the card */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 blur-3xl rounded-full" />

          {/* Status Notifications */}
          <AnimatePresence mode="wait">
            {isError && (
              <motion.div
                initial={{opacity: 0, scale: 0.95}}
                animate={{opacity: 1, scale: 1}}
                className="mb-6 p-4 rounded-2xl bg-error/5 border border-error/20 text-error flex items-center gap-3 text-xs font-bold uppercase tracking-widest"
              >
                <AlertCircle size={16} className="shrink-0" /> {message}
              </motion.div>
            )}

            {isSuccess && (
              <motion.div
                initial={{opacity: 0, scale: 0.95}}
                animate={{opacity: 1, scale: 1}}
                className="mb-6 p-4 rounded-2xl bg-success/5 border border-success/20 text-success flex items-center gap-3 text-xs font-bold uppercase tracking-widest"
              >
                <ShieldCheck size={16} className="shrink-0 animate-pulse" />{" "}
                Identity Authorized
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
            {/* Master Email Input */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-primary ml-1 uppercase tracking-[0.3em]">
                Email
              </label>
              <div className="relative group">
                <Mail
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
                  size={18}
                />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({...formData, email: e.target.value})
                  }
                  className="w-full bg-background border border-border rounded-2xl py-5 pl-14 pr-6 text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all placeholder:text-text-muted/50 text-sm font-bold italic"
                  placeholder="admin@newcafe.com"
                />
              </div>
            </div>

            {/* Security Key Input */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-primary ml-1 uppercase tracking-[0.3em]">
                Security Passkey
              </label>
              <div className="relative group">
                <Lock
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors"
                  size={18}
                />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({...formData, password: e.target.value})
                  }
                  className="w-full bg-background border border-border rounded-2xl py-5 pl-14 pr-6 text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all placeholder:text-text-muted/50 text-sm font-bold tracking-[0.5em]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Action Button: Premium Coffee Theme */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary h-16 rounded-[1.8rem] flex items-center justify-center gap-3 text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 active:scale-[0.98] transition-all"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <>
                  Login{" "}
                  <ArrowRight
                    size={20}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer: Artisan Links */}
        {/* <div className="mt-10 text-center">
          <p className="text-text-muted text-[11px] font-black uppercase tracking-widest">
            New Atelier?{" "}
            <Link
              href="/register"
              className="text-primary font-black border-b-2 border-primary/20 hover:border-primary transition-all ml-1"
            >
              Initialize Vault
            </Link>
          </p>
        </div> */}
      </motion.div>
    </div>
  );
}
