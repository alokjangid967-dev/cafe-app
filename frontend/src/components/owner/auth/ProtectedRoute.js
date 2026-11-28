"use client";
import {useSelector} from "react-redux";
import {useRouter, usePathname} from "next/navigation";
import {useEffect, useState} from "react";
import {Coffee} from "lucide-react";

export default function ProtectedRoute({children}) {
  const {isAuthenticated, isLoading} = useSelector((state) => state.auth);
  const router = useRouter();
  const pathname = usePathname();
  const [isReady, setIsReady] = useState(false);

  const isAuthPage =
    pathname.includes("/login") || pathname.includes("/register");

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated && isAuthPage) {
      router.replace("/owner");
      return;
    }

    if (!isAuthenticated && !isAuthPage) {
      router.replace("/login");
      return;
    }

    setIsReady(true);
  }, [isAuthenticated, isLoading, router, isAuthPage]);

  if (isLoading || !isReady) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-secondary/20 border-t-primary rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-primary/40">
            <Coffee size={20} className="animate-pulse" />
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-lg font-display font-black text-foreground uppercase tracking-tighter italic leading-none">
            Cafe
          </h2>
          <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.4em] animate-pulse">
            Brewing Your Atelier...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
