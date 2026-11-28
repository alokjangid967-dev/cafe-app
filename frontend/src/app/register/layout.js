"use client";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Coffee } from "lucide-react";

/**
 * Auth Guard Layout for /register
 * If the user is already authenticated, immediately redirect them to /owner.
 * This prevents logged-in owners from seeing the registration form.
 */
export default function RegisterLayout({ children }) {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace("/owner");
    } else {
      setIsReady(true);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isReady) {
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

  return <>{children}</>;
}
