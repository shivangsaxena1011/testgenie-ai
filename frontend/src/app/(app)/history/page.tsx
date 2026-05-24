"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  FolderGit2, 
  Trash2, 
  ArrowUpRight, 
  Search, 
  History, 
  HelpCircle, 
  Gauge,
  Clock,
  Sparkles,
  RefreshCw
} from "lucide-react";

interface ProjectItem {
  id: number;
  name: string;
  description: string;
  input_type: string;
  created_at: string;
  latest_generation?: {
    test_count: number;
    coverage: {
      functional: number;
      security: number;
      edge_case: number;
    };
  } | null;
}

export default function HistoryPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (e) {
      console.warn("Could not load history from FastAPI. Loading local mock history:", e);
      // Load fallback mock history for hackathon demo if backend is offline
      const mockHistory: ProjectItem[] = [
        {
          id: 101,
          name: "JWT Authentication Endpoint",
          description: "Login schema, payload checking, validation rules",
          input_type: "swagger",
          created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
          latest_generation: {
            test_count: 8,
            coverage: { functional: 92, security: 85, edge_case: 80 }
          }
        },
        {
          id: 102,
          name: "Stripe Payment Gateway",
          description: "Charge processing and currency check validation",
          input_type: "text",
          created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
          latest_generation: {
            test_count: 8,
            coverage: { functional: 90, security: 78, edge_case: 85 }
          }
        }
      ];
      setProjects(mockHistory);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating
    if (!confirm("Are you sure you want to delete this generation run?")) return;

    try {
      const res = await fetch(`http://localhost:8000/api/projects/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== id));
        // Refresh sidebar project list too
        window.dispatchEvent(new Event("project-saved"));
      }
    } catch (err) {
      console.error(err);
      // Local filter fallback
      setProjects(prev => prev.filter(p => p.id !== id));
    }
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide">Execution History</h2>
            <span className="px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-[10px] text-purple-400 font-semibold uppercase">Saved Runs</span>
          </div>
          <p className="text-xs text-slate-500">Restore or delete previous AI generation runs and metrics logs.</p>
        </div>
        
        <button 
          onClick={fetchHistory}
          className="p-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 hover:text-slate-200 text-slate-400 transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Search Filter bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-600 absolute left-3 top-2.5" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by project name or description..."
          className="w-full bg-slate-950 border border-slate-850 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-300 focus:border-purple-550 outline-none"
        />
      </div>

      {/* History Grid List */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20 text-xs text-slate-500 gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-purple-550" />
          Loading saved history...
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((p) => (
            <div 
              key={p.id} 
              className="glass-panel border border-slate-850/80 rounded-xl p-5 hover:border-slate-800 transition flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-455">
                      <FolderGit2 className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-200 truncate max-w-[200px]">{p.name}</h3>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">{p.input_type} spec</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => handleDelete(p.id, e)}
                      className="p-1.5 rounded hover:bg-slate-900 text-slate-655 hover:text-red-405 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Link href={`/dashboard?projectId=${p.id}`}>
                      <button className="p-1.5 rounded hover:bg-slate-900 text-slate-400 hover:text-purple-400 transition">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </Link>
                  </div>
                </div>

                <p className="text-[11px] text-slate-450 leading-relaxed min-h-[32px]">{p.description || "No description provided."}</p>

                {/* Score badge summary row */}
                {p.latest_generation && (
                  <div className="grid grid-cols-3 gap-2 bg-slate-950/70 p-3 rounded-lg border border-slate-900 text-center font-mono">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-bold block mb-0.5">Tests</span>
                      <span className="text-xs font-bold text-slate-300">{p.latest_generation.test_count}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-bold block mb-0.5">Func</span>
                      <span className="text-xs font-bold text-purple-300">{p.latest_generation.coverage.functional}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-bold block mb-0.5">Sec</span>
                      <span className="text-xs font-bold text-red-300">{p.latest_generation.coverage.security}%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Timestamp footer */}
              <div className="mt-5 pt-3 border-t border-slate-900/80 flex items-center justify-between text-[10px] text-slate-550">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(p.created_at).toLocaleString()}
                </span>
                
                <Link href={`/dashboard?projectId=${p.id}`}>
                  <span className="text-purple-400 hover:underline font-semibold cursor-pointer">
                    Restore session
                  </span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel border border-slate-850 rounded-xl p-10 text-center text-xs text-slate-500 space-y-3">
          <History className="w-8 h-8 mx-auto text-slate-700" />
          <p className="max-w-xs mx-auto">No saved generation runs found in your workspace log yet.</p>
        </div>
      )}
    </div>
  );
}
