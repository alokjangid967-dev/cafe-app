"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {motion, AnimatePresence} from "framer-motion";
import {
  Upload,
  Store,
  User,
  Lock,
  Mail,
  Phone,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Coffee,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import {registerUser} from "@/services/authService";
import { useToast } from "@/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const {addToast} = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [logoPreview, setLogoPreview] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "owner",
    cafeName: "",
    cafeAddress: "",
    cafePhone: "",
    cafeLogo: null,
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({...formData, cafeLogo: file});
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === "cafeLogo" && formData[key]) {
        data.append(key, formData[key]);
      } else if (key !== "cafeLogo") {
        data.append(key, formData[key]);
      }
    });

    try {
      const response = await registerUser(data);
      if (response.success) {
        addToast("Atelier Successfully Initialized!", "success"); // Success Toast
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data));
        router.push("/owner");
      }
    } catch (err) {
      const errMsg = err.message || "Registration failed.";
      setError(errMsg);
      addToast(errMsg, "error"); // Error Toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 md:p-8 relative overflow-hidden selection:bg-primary/20">
      {/* 🏛️ Boutique Ambiance Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary/5 blur-[140px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{opacity: 0, scale: 0.98}}
        animate={{opacity: 1, scale: 1}}
        className="z-10 w-full max-w-6xl glass-card flex flex-col lg:flex-row overflow-hidden shadow-2xl border-border bg-card"
      >
        {/* Left Side: Coffee-Themed Brand Intro */}
        <div className="lg:w-[38%] bg-background p-10 md:p-14 border-b lg:border-b-0 lg:border-r border-border flex flex-col justify-between relative overflow-hidden shrink-0">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black tracking-[0.2em] uppercase mb-8">
              <ShieldCheck size={14} /> Secure Initialization
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-black text-foreground mb-6 leading-[1.1] tracking-tighter italic uppercase">
              Build Your <br />
              <span className="text-primary">Digital</span> Atelier.
            </h2>
            <p className="text-text-muted text-sm font-medium leading-relaxed italic border-l-4 border-secondary/30 pl-4">
              Empowering high-end cafes with world-class ordering and management
              intelligence.
            </p>
          </div>

          <div className="space-y-8 relative z-10 py-12">
            <FeatureItem
              text="Bespoke QR Menus"
              desc="Tailored to your cafe's brand."
            />
            <FeatureItem
              text="Live Kitchen Feed"
              desc="Real-time order synchronization."
            />
            <FeatureItem
              text="Executive Analytics"
              desc="Track revenue and table activity."
            />
          </div>

          <div className="relative z-10 pt-8 border-t border-border flex items-center gap-3 text-primary">
            <Coffee size={24} />
            <span className="text-[11px] font-black uppercase tracking-[0.3em]">
              Cafe System
            </span>
          </div>

          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        </div>

        {/* Right Side: Professional Terminal Form */}
        <div className="flex-1 p-8 md:p-12 lg:p-16 overflow-y-auto max-h-[95vh] md:max-h-[90vh] no-scrollbar">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">
                  Setup Configuration
                </span>
              </div>
              <h1 className="text-4xl font-display font-black text-foreground tracking-tighter italic leading-none">
                Registration
              </h1>
            </div>
            <Link
              href="/login"
              className="text-primary text-[10px] font-black hover:text-primary-hover tracking-[0.2em] uppercase border-b border-primary/20 pb-1"
            >
              Existing Operator?
            </Link>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{height: 0, opacity: 0}}
                animate={{height: "auto", opacity: 1}}
                exit={{height: 0, opacity: 0}}
                className="mb-8"
              >
                <div className="bg-error/5 border border-error/20 text-error p-4 rounded-2xl flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                  <AlertCircle size={18} className="shrink-0" /> {error}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {/* Personal Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-1 bg-primary rounded-full" />
                  <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">
                    Owner Identity
                  </h3>
                </div>
                <InputField
                  icon={<User size={18} />}
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({...formData, name: e.target.value})
                  }
                />
                <InputField
                  icon={<Mail size={18} />}
                  type="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({...formData, email: e.target.value})
                  }
                />
                <InputField
                  icon={<Lock size={18} />}
                  type="password"
                  placeholder="Secure Password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({...formData, password: e.target.value})
                  }
                />
                <InputField
                  icon={<Phone size={18} />}
                  placeholder="Contact Number"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({...formData, phone: e.target.value})
                  }
                />
              </div>

              {/* Cafe Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-1 bg-primary rounded-full" />
                  <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">
                    Establishment
                  </h3>
                </div>

                <div className="flex items-center gap-5 p-5 bg-background border border-border rounded-[2rem] group transition-all hover:border-primary/40 shadow-sm">
                  <label className="relative cursor-pointer shrink-0">
                    <div className="w-20 h-20 rounded-2xl bg-card border-2 border-dashed border-border flex items-center justify-center overflow-hidden transition-all group-hover:border-primary/40 group-hover:bg-card-soft">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          className="w-full h-full object-cover"
                          alt="Preview"
                        />
                      ) : (
                        <Upload size={24} className="text-text-muted" />
                      )}
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                  </label>
                  <div>
                    <p className="text-xs font-black text-foreground uppercase tracking-widest mb-1">
                      Brand Identity
                    </p>
                    <p className="text-[9px] font-bold text-text-muted uppercase tracking-tighter">
                      Upload cafe logo (PNG/JPG)
                    </p>
                  </div>
                </div>

                <InputField
                  icon={<Store size={18} />}
                  placeholder="Business Name"
                  value={formData.cafeName}
                  onChange={(e) =>
                    setFormData({...formData, cafeName: e.target.value})
                  }
                />
                <InputField
                  icon={<MapPin size={18} />}
                  placeholder="Physical Address"
                  value={formData.cafeAddress}
                  onChange={(e) =>
                    setFormData({...formData, cafeAddress: e.target.value})
                  }
                />
                <InputField
                  icon={<Phone size={18} />}
                  placeholder="Business Phone (Optional)"
                  value={formData.cafePhone}
                  onChange={(e) =>
                    setFormData({...formData, cafePhone: e.target.value})
                  }
                />
              </div>
            </div>

            <div className="pt-10 border-t border-border flex flex-col md:flex-row items-center justify-between gap-8">
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto min-w-[280px] btn-primary h-16 flex items-center justify-center gap-3 shadow-xl shadow-primary/20 text-sm font-black uppercase tracking-[0.2em] italic transition-all active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={24} />
                    <span>SYNCHRONIZING...</span>
                  </>
                ) : (
                  <>
                    <span>LAUNCH MY CAFE</span>
                    <CheckCircle2 size={20} />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

function FeatureItem({text, desc}) {
  return (
    <div className="flex items-start gap-5">
      <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5 shadow-sm shadow-primary/5">
        <CheckCircle2 size={16} className="text-primary" />
      </div>
      <div>
        <p className="text-[13px] font-black text-foreground uppercase tracking-tight leading-none mb-1">
          {text}
        </p>
        <p className="text-[11px] font-medium text-text-muted leading-tight italic">
          {desc}
        </p>
      </div>
    </div>
  );
}

function InputField({icon, ...props}) {
  return (
    <div className="relative group/field">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within/field:text-primary transition-colors">
        {icon}
      </div>
      <input
        className="w-full bg-background border border-border rounded-2xl py-4.5 pl-14 pr-6 outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm placeholder:text-text-muted/40 font-bold italic"
        required
        {...props}
      />
    </div>
  );
}
