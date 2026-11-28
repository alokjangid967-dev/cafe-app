"use client";
import { useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Coffee } from "lucide-react";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
  const router = useRouter();
  const pathname = usePathname();

  const isAuthPage =
    pathname.includes("/login") || pathname.includes("/register");

  const shouldRedirectToOwner = !isLoading && isAuthenticated && isAuthPage;
  const shouldRedirectToLogin = !isLoading && !isAuthenticated && !isAuthPage;
  const isReady = !isLoading && !shouldRedirectToOwner && !shouldRedirectToLogin;

  useEffect(() => {
    if (shouldRedirectToOwner) {
      router.replace("/owner");
    } else if (shouldRedirectToLogin) {
      router.replace("/login");
    }
  }, [shouldRedirectToOwner, shouldRedirectToLogin, router]);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-center relative">
          <Coffee size={20} className="text-primary animate-pulse" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-display font-semibold text-foreground">CafeFlow</p>
          <p className="text-xs text-text-muted">Preparing your workspace...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
