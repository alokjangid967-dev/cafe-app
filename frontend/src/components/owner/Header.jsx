"use client";
import { UserCircle, Menu, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { useSocket } from "../SocketProvider";

export default function Header({ isSidebarOpen, setSidebarOpen }) {
  const { isAudioEnabled, setIsAudioEnabled } = useSocket();
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-card/90 backdrop-blur-md border-b border-border z-[70] px-4 md:px-6 flex items-center justify-between">
      {/* Left: Brand Identity */}
      <Link href="/owner" className="flex items-center gap-2.5 group">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/20 group-hover:bg-primary-hover transition-colors shrink-0">
          <span className="text-white font-display font-bold text-base uppercase">
            {user?.cafeName ? user.cafeName.charAt(0) : "C"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-base font-display font-bold text-foreground tracking-tight leading-none group-hover:text-primary transition-colors">
            {user?.cafeName || "CafeFlow"}
          </span>
          <span className="text-[10px] font-medium text-text-muted mt-0.5">
            Management Console
          </span>
        </div>
      </Link>

      {/* Right: Compact Action Boxes */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setIsAudioEnabled(!isAudioEnabled)}
          title={isAudioEnabled ? "Mute order alerts" : "Enable order sound alerts"}
          className={`flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
            isAudioEnabled
              ? "bg-success/10 border-success/25 text-success"
              : "bg-background border-border text-text-muted hover:border-primary/30 hover:text-primary"
          }`}
        >
          {isAudioEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span className="hidden sm:inline">
            {isAudioEnabled ? "Alerts Live" : "Alerts Muted"}
          </span>
        </button>

        <Link
          href="/owner/profile"
          className="flex items-center gap-2.5 h-9 pl-2.5 pr-1.5 rounded-xl bg-background border border-border hover:border-primary/30 transition-all group"
        >
          <div className="hidden md:block text-right leading-none">
            <p className="text-xs font-semibold text-foreground">{user?.name || "Owner"}</p>
            <p className="text-[10px] text-text-muted capitalize mt-0.5">{user?.role || "owner"}</p>
          </div>
          <div className="w-6 h-6 rounded-lg bg-card border border-border flex items-center justify-center overflow-hidden shrink-0">
            {user?.cafeLogo ? (
              <img src={user.cafeLogo} alt="Cafe" className="w-full h-full object-cover" />
            ) : (
              <UserCircle size={16} className="text-text-muted" />
            )}
          </div>
        </Link>

        <button
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          aria-label="Toggle Menu"
          className="w-9 h-9 bg-primary text-white rounded-xl md:hidden flex items-center justify-center active:scale-95 transition-all shadow-sm"
        >
          {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}
