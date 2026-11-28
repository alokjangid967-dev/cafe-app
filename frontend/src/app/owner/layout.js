"use client";
import ProtectedRoute from "@/components/owner/auth/ProtectedRoute";
import OwnerLayout from "@/components/owner/OwnerLayout";
import {SocketProvider} from "@/components/SocketProvider";

export default function DashboardLayout({children}) {
  return (
    <ProtectedRoute>
      <SocketProvider>
        <OwnerLayout>{children}</OwnerLayout>
      </SocketProvider>
    </ProtectedRoute>
  );
}
