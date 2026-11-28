"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { registerUser } from "@/services/authService";
import { useToast } from "@/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const { addToast } = useToast();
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
      setFormData({ ...formData, cafeLogo: file });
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
        addToast("Cafe registered successfully!", "success");
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data));
        router.push("/owner");
      }
    } catch (err) {
      const errMsg = err.message || "Registration failed.";
      setError(errMsg);
      addToast(errMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 md:p-6 relative overflow-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/6 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-secondary/12 blur-3xl rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="z-10 w-full max-w-4xl space-y-4"
      >
        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-primary transition-colors"
          >
            <ArrowLeft size={14} /> Back
          </Link>
          <Link href="/login" className="text-xs font-semibold text-primary hover:underline">
            Already registered? Sign in
          </Link>
        </div>

        <div className="bg-card border border-border rounded-3xl flex flex-col lg:flex-row overflow-hidden shadow-[0_10px_40px_rgba(139,94,60,0.07)]">
          {/* Left Compact Summary Rail */}
          <div className="lg:w-[34%] bg-card-soft/50 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-border flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/15 text-primary text-[11px] font-semibold">
                <ShieldCheck size={13} /> Cafe Onboarding
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground tracking-tight leading-snug">
                Launch your digital <span className="text-primary">CafeFlow</span>
              </h2>
              <p className="text-xs text-text-muted leading-relaxed">
                Set up your cafe profile, QR table ordering, and live kitchen dashboard in minutes.
              </p>
            </div>

            <div className="space-y-2.5">
              <FeatureBox text="Bespoke QR Menus" desc="Instant table scanning for guests" />
              <FeatureBox text="Live Order Tickets" desc="Real-time kitchen notifications" />
              <FeatureBox text="Revenue Overview" desc="Daily stats & table occupancy" />
            </div>

            <div className="pt-4 border-t border-border flex items-center gap-2 text-primary">
              <Coffee size={16} />
              <span className="text-xs font-display font-semibold">CafeFlow Suite</span>
            </div>
          </div>

          {/* Right Form */}
          <div className="flex-1 p-6 md:p-8">
            <div className="mb-6">
              <h1 className="text-xl font-display font-bold text-foreground">Create Cafe Account</h1>
              <p className="text-xs text-text-muted mt-0.5">Fill in your owner and establishment details</p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-5 bg-error/8 border border-error/20 text-error p-3 rounded-xl flex items-center gap-2.5 text-xs font-medium"
                >
                  <AlertCircle size={15} className="shrink-0" /> {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Owner Box */}
                <div className="bg-background/60 border border-border rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    <h3 className="text-xs font-semibold text-foreground">Owner Identity</h3>
                  </div>
                  <InputField
                    icon={<User size={15} />}
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <InputField
                    icon={<Mail size={15} />}
                    type="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <InputField
                    icon={<Lock size={15} />}
                    type="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <InputField
                    icon={<Phone size={15} />}
                    placeholder="Contact Number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                {/* Establishment Box */}
                <div className="bg-background/60 border border-border rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-border">
                    <span className="w-2 h-2 rounded-full bg-secondary" />
                    <h3 className="text-xs font-semibold text-foreground">Cafe Details</h3>
                  </div>

                  <div className="flex items-center gap-3 p-2.5 bg-card border border-border rounded-xl">
                    <label className="relative cursor-pointer shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-background border border-dashed border-border flex items-center justify-center overflow-hidden hover:border-primary transition-colors">
                        {logoPreview ? (
                          <img src={logoPreview} className="w-full h-full object-cover" alt="Preview" />
                        ) : (
                          <Upload size={16} className="text-text-muted" />
                        )}
                      </div>
                      <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                    </label>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground">Cafe Logo</p>
                      <p className="text-[11px] text-text-muted truncate">PNG or JPG recommended</p>
                    </div>
                  </div>

                  <InputField
                    icon={<Store size={15} />}
                    placeholder="Cafe Name"
                    value={formData.cafeName}
                    onChange={(e) => setFormData({ ...formData, cafeName: e.target.value })}
                  />
                  <InputField
                    icon={<MapPin size={15} />}
                    placeholder="Physical Address"
                    value={formData.cafeAddress}
                    onChange={(e) => setFormData({ ...formData, cafeAddress: e.target.value })}
                  />
                  <InputField
                    icon={<Phone size={15} />}
                    placeholder="Cafe Phone (Optional)"
                    value={formData.cafePhone}
                    required={false}
                    onChange={(e) => setFormData({ ...formData, cafePhone: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-auto min-w-[200px] btn-primary h-11 text-sm rounded-xl"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <span>Launch My Cafe</span>
                      <CheckCircle2 size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function FeatureBox({ text, desc }) {
  return (
    <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-card border border-border">
      <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
        <CheckCircle2 size={13} />
      </div>
      <div>
        <p className="text-xs font-semibold text-foreground leading-tight">{text}</p>
        <p className="text-[11px] text-text-muted leading-snug mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function InputField({ icon, required = true, ...props }) {
  return (
    <div className="relative group/field">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within/field:text-primary transition-colors">
        {icon}
      </div>
      <input
        className="w-full h-10 bg-card border border-border rounded-xl pl-9 pr-3 text-xs font-medium text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-text-muted/50"
        required={required}
        {...props}
      />
    </div>
  );
}
