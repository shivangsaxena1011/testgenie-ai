"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { 
  Sparkles, 
  LayoutGrid, 
  MessageSquareCode, 
  Network, 
  History, 
  FolderGit2, 
  ChevronDown, 
  Plus, 
  HelpCircle,
  LogOut,
  User,
  Settings2,
  Bell
} from "lucide-react";

interface SidebarProps {
  recentProjects?: Array<{ id: number; name: string }>;
  onNewProject?: () => void;
}

export default function Sidebar({ recentProjects = [], onNewProject }: SidebarProps) {
  const pathname = usePathname();
  const [workspace, setWorkspace] = useState("Personal Workspace");
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
  const [projectsList, setProjectsList] = useState(recentProjects);

  // Sync with incoming prop or fetch
  useEffect(() => {
    setProjectsList(recentProjects);
  }, [recentProjects]);

  const navItems = [
    { name: "Workspace", href: "/dashboard", icon: LayoutGrid },
    { name: "AI QA Assistant", href: "/assistant", icon: MessageSquareCode },
    { name: "Agent Architecture", href: "/architecture", icon: Network },
    { name: "Recent History", href: "/history", icon: History },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 glass-panel h-screen flex flex-col fixed left-0 top-0 z-40 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-wide bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            TESTGENIE AI
          </h1>
          <span className="text-[10px] text-purple-400 font-semibold tracking-wider uppercase">QA AGENT</span>
        </div>
      </div>

      {/* Workspace Selector */}
      <div className="px-4 py-3 relative">
        <button 
          onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
          className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-900/50 border border-slate-800/80 hover:border-slate-700 transition text-left text-xs font-medium text-slate-300"
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            {workspace}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {showWorkspaceMenu && (
          <div className="absolute top-12 left-4 right-4 bg-slate-950 border border-slate-800 rounded-lg shadow-2xl z-50 p-1 text-xs">
            <button 
              onClick={() => { setWorkspace("Personal Workspace"); setShowWorkspaceMenu(false); }}
              className="w-full text-left p-2 hover:bg-slate-900 rounded text-slate-300"
            >
              Personal Workspace
            </button>
            <button 
              onClick={() => { setWorkspace("QA Team Alpha"); setShowWorkspaceMenu(false); }}
              className="w-full text-left p-2 hover:bg-slate-900 rounded text-slate-300"
            >
              QA Team Alpha
            </button>
            <button 
              onClick={() => { setWorkspace("Enterprise Suite"); setShowWorkspaceMenu(false); }}
              className="w-full text-left p-2 hover:bg-slate-900 rounded text-slate-300"
            >
              Enterprise Suite
            </button>
          </div>
        )}
      </div>

      {/* Nav Links */}
      <div className="flex-1 px-3 py-2 overflow-y-auto space-y-1">
        <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 px-3 mb-2">Navigation</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <span className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition duration-150 cursor-pointer ${
                isActive 
                  ? "bg-purple-600/10 border border-purple-500/20 text-purple-400 font-semibold" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent"
              }`}>
                <Icon className={`w-4 h-4 ${isActive ? "text-purple-400" : "text-slate-400"}`} />
                {item.name}
              </span>
            </Link>
          );
        })}

        {/* Saved Projects Section */}
        <div className="pt-6">
          <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-slate-500 px-3 mb-2">
            <span>Recent Projects</span>
            {onNewProject && (
              <button onClick={onNewProject} className="hover:text-purple-400 transition">
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="space-y-0.5 max-h-48 overflow-y-auto">
            {projectsList.length > 0 ? (
              projectsList.map((proj) => (
                <Link key={proj.id} href={`/dashboard?projectId=${proj.id}`}>
                  <span className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 cursor-pointer truncate transition ${
                    pathname === `/dashboard` && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("projectId") === String(proj.id)
                      ? "text-purple-400 font-semibold bg-purple-950/20"
                      : ""
                  }`}>
                    <FolderGit2 className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                    <span className="truncate">{proj.name}</span>
                  </span>
                </Link>
              ))
            ) : (
              <div className="text-[10px] text-slate-600 px-3 py-2 italic">No recent runs</div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-semibold text-xs uppercase">
              JD
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-300">Judge Demo</div>
              <div className="text-[9px] text-slate-500">hackathon@demo.com</div>
            </div>
          </div>
          <button className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-500 hover:text-slate-300 transition">
            <Bell className="w-3.5 h-3.5" />
          </button>
        </div>
        
        <div className="flex gap-2">
          <Link href="/" className="flex-1">
            <button className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-medium text-slate-400 hover:text-slate-250 transition">
              <LogOut className="w-3 h-3" />
              Sign Out
            </button>
          </Link>
        </div>
      </div>
    </aside>
  );
}
