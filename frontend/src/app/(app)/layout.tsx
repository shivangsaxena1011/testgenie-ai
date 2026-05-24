"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [recentProjects, setRecentProjects] = useState<Array<{ id: number; name: string }>>([]);

  const fetchRecentProjects = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/projects");
      if (response.ok) {
        const data = await response.json();
        setRecentProjects(data);
      }
    } catch (error) {
      console.warn("Could not fetch projects from backend, falling back to local storage:", error);
      // Try local storage
      const cached = localStorage.getItem("testgenie_projects");
      if (cached) {
        try {
          setRecentProjects(JSON.parse(cached));
        } catch (_) {}
      }
    }
  };

  useEffect(() => {
    fetchRecentProjects();
    // Listen for custom project save events to reload the sidebar list instantly
    window.addEventListener("project-saved", fetchRecentProjects);
    return () => {
      window.removeEventListener("project-saved", fetchRecentProjects);
    };
  }, []);

  const handleNewProject = () => {
    // Dispatch redirect or clear state
    if (typeof window !== "undefined") {
      window.location.href = "/dashboard?new=true";
    }
  };

  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex">
      {/* Glow effects */}
      <div className="fixed top-0 left-64 w-[600px] h-[300px] bg-purple-900/10 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="fixed bottom-0 right-0 w-[400px] h-[300px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      
      {/* Sidebar navigation */}
      <Sidebar recentProjects={recentProjects} onNewProject={handleNewProject} />

      {/* Main app container */}
      <main className="flex-1 pl-64 min-h-screen relative z-10 flex flex-col">
        {children}
      </main>
    </div>
  );
}
