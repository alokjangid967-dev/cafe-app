"use client";
import {useState, useEffect} from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function OwnerLayout({children}) {
  // Default to true for desktop experience
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  // Intelligent Resize Handling
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        // Auto-open/expand when moving back to Desktop
        setSidebarOpen(true);
      } else {
        // Auto-close when moving to Mobile/Tablet
        setSidebarOpen(false);
      }
    };

    // Initial check
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/10">
      {/* Header with real-time audio and dynamic branding */}
      <Header isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex pt-20">
        {/* Sidebar: Adaptive for Mobile (Overlay) and Desktop (Rail) */}
        <Sidebar isOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main
          className={`flex-1 transition-all duration-300 p-4 md:p-8 lg:p-10 ${
            isSidebarOpen ? "md:ml-[280px]" : "md:ml-[80px]"
          }`}
        >
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Global Mobile Backdrop: Only visible on small screens when sidebar is open */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-[55] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
