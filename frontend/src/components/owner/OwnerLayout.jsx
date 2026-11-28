"use client";
import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function OwnerLayout({ children }) {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/10">
      <Header isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex pt-16">
        <Sidebar isOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main
          className={`flex-1 min-w-0 transition-all duration-200 p-4 md:p-6 lg:p-8 ${
            isSidebarOpen ? "md:ml-[240px]" : "md:ml-[72px]"
          }`}
        >
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
