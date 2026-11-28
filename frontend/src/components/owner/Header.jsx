"use client";
import { UserCircle, Menu, Volume2, VolumeX, Sparkles, X, Bell } from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { useSocket } from "../SocketProvider";

export default function Header({ isSidebarOpen, setSidebarOpen }) {
  const { isAudioEnabled, setIsAudioEnabled } = useSocket();
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="fixed top-0 left-0 right-0 h-20 bg-background/90 backdrop-blur-xl border-b border-border z-[70] px-4 md:px-8 flex items-center justify-between">
      
      {/* Left: Dynamic Cafe Identity */}
      <div className="flex items-center gap-4">
        <Link href="/owner" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:rotate-6 transition-transform shrink-0">
            <span className="text-white font-bold text-xl italic uppercase">
              {user?.cafeName ? user.cafeName.charAt(0) : "C"}
            </span>
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg md:text-xl font-display font-black text-foreground tracking-tighter uppercase italic leading-none group-hover:text-primary transition-colors">
              {user?.cafeName || "CafeFlow"}
            </h1>
            {/* <span className="text-[8px] font-black text-secondary uppercase tracking-[0.3em] mt-1">
              Premium Atelier
            </span> */}
          </div>
        </Link>
      </div>

      {/* Right: Restored Actions & Responsive Toggle */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Restored: Audio Notification Toggle */}
        <button
          onClick={() => setIsAudioEnabled(!isAudioEnabled)}
          className={`flex items-center gap-2 px-3 md:px-4 py-2 rounded-xl border transition-all duration-300 ${
            isAudioEnabled
              ? "bg-success/10 border-success/20 text-success"
              : "bg-primary/5 border-primary/20 text-primary animate-pulse"
          }`}
        >
          {isAudioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span className="text-[9px] font-black uppercase tracking-widest hidden sm:inline">
            {isAudioEnabled ? "Live" : "Muted"}
          </span>
        </button>

        {/* Profile Identity: Hidden on Mobile for clean UI */}
        <Link
          href="/owner/profile"
          className="hidden md:flex items-center gap-3 pl-2 py-1 pr-1.5 rounded-2xl hover:bg-card-soft transition-all group"
        >
          <div className="text-right">
            <p className="text-sm font-bold text-foreground">{user?.name || "Cafe"}</p>
            <p className="text-[9px] font-black text-text-muted uppercase tracking-widest">{user?.role || "cafe"}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center overflow-hidden shadow-sm group-hover:border-primary transition-all">
             {user?.cafeLogo ? <img src={user.cafeLogo} className="w-full h-full object-cover" /> : <UserCircle size={24} className="text-text-muted" />}
          </div>
        </Link>

        {/* Mobile Menu Icon: Positioned on the Right */}
        <button
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="p-2.5 bg-primary text-white rounded-xl md:hidden active:scale-90 transition-all shadow-lg shadow-primary/20 ml-2"
        >
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}