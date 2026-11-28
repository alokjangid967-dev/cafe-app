"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  User, Mail, MapPin, Phone, Coffee, 
  BadgeCheck, Loader2, Store, Briefcase, 
  Calendar, Smartphone, Sparkles, Globe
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
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-primary" size={40} />
        <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Loading Identity...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 pb-5 px-4 md:px-0">
      {/* 1. Sculpted Artisan Identity Header */}
      <section className="relative w-full h-auto min-h-[140px] rounded-[2.5rem] overflow-hidden border border-border shadow-xl bg-card p-6 md:p-10">
        {/* Boutique Background Glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 blur-[100px] rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-secondary/10 blur-[80px] rounded-full" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-8 text-center md:text-left">
          {/* Cafe Logo Showcase */}
          <div className="relative shrink-0">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 md:w-24 md:h-24 rounded-[2rem] bg-background border-2 border-primary p-1 shadow-lg"
            >
              <div className="w-full h-full rounded-[1.8rem] overflow-hidden flex items-center justify-center bg-card">
                {profile?.cafeLogo ? (
                  <img src={profile.cafeLogo} alt="Cafe Logo" className="w-full h-full object-cover" />
                ) : (
                  <Coffee className="text-primary" size={32} />
                )}
              </div>
            </motion.div>
            <div className="absolute bottom-1 right-1 bg-success w-5 h-5 rounded-full border-4 border-card" />
          </div>

          <div className="space-y-2">
            <div className="flex flex-col md:flex-row items-center gap-2">
              <h1 className="text-2xl md:text-4xl font-display font-black text-foreground tracking-tighter uppercase italic leading-none">
                {profile?.cafeName || "New Cafe"}
              </h1>
              <BadgeCheck size={24} className="text-primary shrink-0" />
            </div>
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 md:gap-6">
               {/* <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] leading-none">
                 Master Atelier
               </p> */}
               {/* <span className="hidden md:block h-3 w-[1px] bg-border" /> */}
               <div className="flex items-center gap-2 text-text-muted">
                  <MapPin size={12} className="text-secondary" />
                  <span className="text-[10px] font-bold uppercase tracking-widest italic">{profile?.cafeAddress || "Jaipur, Rajasthan"}</span>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Professional Credentials Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Brand Details Card */}
        <div className="glass-card p-8 md:p-10 group border-border hover:border-primary/40">
          <SectionHeader icon={<Store size={20} />} title="Cafe Details" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-8">
            <MediumField label="Cafe Name" value={profile?.cafeName} />
            <MediumField label="Cafe Phone No." value={profile?.cafePhone} icon={<Phone size={14}/>} />
            <div className="sm:col-span-2">
              <MediumField label="Cafe Address" value={profile?.cafeAddress} icon={<MapPin size={14}/>} />
            </div>
          </div>
        </div>

        {/* Founder Details Card */}
        <div className="glass-card p-8 md:p-10 group border-border hover:border-primary/40">
          <SectionHeader icon={<Briefcase size={20} />} title="Owner Details" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-8">
            <MediumField label="Full Name" value={profile?.name} />
            <MediumField label="Phone NO." value={profile?.phone} icon={<Smartphone size={14}/>} />
            <div className="sm:col-span-2">
              <MediumField label="Email" value={profile?.email} icon={<Mail size={14}/>} />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Refined Status Footer */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-8 py-6 bg-card border border-border rounded-[2rem] shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Calendar size={16} />
          </div>
          <span className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em]">
            Member Since: {new Date(profile?.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </span>
        </div>
        
       
      </div>
    </div>
  );
}

function SectionHeader({ icon, title }) {
  return (
    <div className="flex items-center gap-3 pb-6 border-b border-border">
      <div className="text-primary bg-primary/10 p-2.5 rounded-2xl">{icon}</div>
      <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em] italic">{title}</h3>
      <Sparkles size={14} className="ml-auto text-secondary opacity-50" />
    </div>
  );
}

function MediumField({ label, value, icon }) {
  return (
    <div className="space-y-2 group/field">
      <p className="text-[10px] font-black text-text-muted group-hover/field:text-primary uppercase tracking-widest transition-colors ml-1">
        {label}
      </p>
      <div className="flex items-center gap-3.5 text-sm font-bold text-foreground bg-background px-5 py-4 rounded-2xl border border-border group-hover/field:border-primary/30 group-hover/field:shadow-sm transition-all italic">
        {icon && <span className="text-secondary shrink-0">{icon}</span>}
        <span className="truncate">{value || "Awaiting Setup..."}</span>
      </div>
    </div>
  );
}