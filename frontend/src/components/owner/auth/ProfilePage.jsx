"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  MapPin,
  Phone,
  Coffee,
  BadgeCheck,
  Loader2,
  Store,
  Briefcase,
  Calendar,
  Smartphone,
  User,
} from "lucide-react";
import { getUserProfile } from "@/services/authService";
import { useToast } from "@/components/Toast";

export default function ProfilePage() {
  const { addToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await getUserProfile(token);
        setProfile(response.data);
      } catch (err) {
        addToast("Failed to load identity profile.", "error");
        console.error("Profile Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [addToast]);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-primary" size={28} />
        <p className="text-xs font-medium text-text-muted">Loading profile...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full space-y-5 pb-8"
    >
      {/* Compact Header Banner Box */}
      <section className="glass-card p-5 md:p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-card-soft border border-border overflow-hidden flex items-center justify-center shadow-xs">
              {profile?.cafeLogo ? (
                <img src={profile.cafeLogo} alt="Cafe Logo" className="w-full h-full object-cover" />
              ) : (
                <Coffee className="text-primary" size={26} />
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-success border-2 border-card" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl md:text-2xl font-display font-bold text-foreground tracking-tight">
                {profile?.cafeName || "My Cafe"}
              </h1>
              <BadgeCheck size={18} className="text-primary shrink-0" />
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={12} className="text-primary" />
                {profile?.cafeAddress || "Address not set"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-background border border-border text-xs text-text-muted shrink-0">
          <Calendar size={14} className="text-primary" />
          <span>
            Joined{" "}
            {profile?.createdAt
              ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })
              : "—"}
          </span>
        </div>
      </section>

      {/* Compact Two-Column Small Box Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card p-5 space-y-4">
          <SectionHeader icon={<Store size={16} />} title="Cafe Information" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SmallInfoBox label="Cafe Name" value={profile?.cafeName} icon={<Store size={14} />} />
            <SmallInfoBox label="Cafe Phone" value={profile?.cafePhone} icon={<Phone size={14} />} />
            <div className="sm:col-span-2">
              <SmallInfoBox label="Address" value={profile?.cafeAddress} icon={<MapPin size={14} />} />
            </div>
          </div>
        </div>

        <div className="glass-card p-5 space-y-4">
          <SectionHeader icon={<Briefcase size={16} />} title="Owner Information" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SmallInfoBox label="Full Name" value={profile?.name} icon={<User size={14} />} />
            <SmallInfoBox label="Phone Number" value={profile?.phone} icon={<Smartphone size={14} />} />
            <div className="sm:col-span-2">
              <SmallInfoBox label="Email Address" value={profile?.email} icon={<Mail size={14} />} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeader({ icon, title }) {
  return (
    <div className="flex items-center gap-2.5 pb-3 border-b border-border">
      <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
        {icon}
      </div>
      <h2 className="text-sm font-display font-semibold text-foreground">{title}</h2>
    </div>
  );
}

function SmallInfoBox({ label, value, icon }) {
  return (
    <div className="bg-background border border-border rounded-xl p-3 hover:border-primary/30 transition-colors">
      <p className="text-[11px] font-medium text-text-muted mb-1">{label}</p>
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        {icon && <span className="text-primary/70 shrink-0">{icon}</span>}
        <span className="truncate">{value || "Not provided"}</span>
      </div>
    </div>
  );
}
