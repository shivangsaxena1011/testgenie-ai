"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  ShieldAlert, 
  Zap, 
  Terminal, 
  ArrowRight, 
  Layers, 
  FileCode2, 
  Gauge, 
  CheckCircle,
  Play
} from "lucide-react";

export default function LandingPage() {
  const [demoStep, setDemoStep] = useState("idle"); // idle, analyzing, security, edge, done
  const [demoLog, setDemoLog] = useState<string[]>([]);
  const [demoProgress, setDemoProgress] = useState(0);

  const startDemo = async () => {
    if (demoStep !== "idle") return;
    
    setDemoStep("analyzing");
    setDemoLog(["[Orchestrator] Starting multi-agent testing pipeline...", "[Requirement Agent] Parsing payment gateway constraints..."]);
    setDemoProgress(15);
    
    await new Promise((r) => setTimeout(r, 1200));
    setDemoStep("security");
    setDemoLog(prev => [...prev, "[Security Agent] Auditing injection vulnerabilities...", "[Security Agent] Found missing X-Idempotency-Key validation."]);
    setDemoProgress(45);
    
    await new Promise((r) => setTimeout(r, 1200));
    setDemoStep("edge");
    setDemoLog(prev => [...prev, "[Edge Case Agent] Injecting overflow strings...", "[Edge Case Agent] Testing float precision rounding bounds."]);
    setDemoProgress(75);
    
    await new Promise((r) => setTimeout(r, 1000));
    setDemoStep("done");
    setDemoLog(prev => [...prev, "[Coverage Agent] Calculating logic block coverage score...", "[Export Agent] Generating Jest and PyTest scripts.", "[Orchestrator] Pipeline execution completed successfully!"]);
    setDemoProgress(100);
  };

  const resetDemo = () => {
    setDemoStep("idle");
    setDemoLog([]);
    setDemoProgress(0);
  };

  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 relative overflow-hidden flex flex-col">
      {/* Background radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-purple-900/20 rounded-full blur-[160px] pointer-events-none z-0"></div>
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] bg-indigo-900/10 rounded-full blur-[140px] pointer-events-none z-0"></div>
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-0"></div>

      {/* Header */}
      <header className="w-full border-b border-slate-900 bg-slate-950/40 backdrop-blur-md py-4 px-6 md:px-12 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-base tracking-wide bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              TESTGENIE AI
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <button className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 flex items-center gap-2">
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 max-w-7xl mx-auto px-6 md:px-12 pt-20 pb-16 flex flex-col lg:flex-row items-center gap-12 relative z-10">
        <div className="flex-1 text-center lg:text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/30 border border-purple-500/30 text-purple-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Next-Gen Multi-Agent Testing Suite
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
            Generate Bulletproof <br className="hidden md:inline" />
            <span className="bg-gradient-to-r from-purple-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              Test Cases in Seconds
            </span>
          </h2>
          <p className="text-slate-400 text-base md:text-lg max-w-xl mx-auto lg:mx-0 font-light leading-relaxed">
            TestGenie AI coordinates separate specialized AI agents—Security, Edge-Case, and Logic Analyzer—to automatically build production-grade Jest, PyTest, Cypress, and Postman testing scripts from requirements or OpenAPI files.
          </p>
          <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 pt-4">
            <Link href="/dashboard">
              <button className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-base transition shadow-xl shadow-purple-500/20 hover:shadow-purple-500/30 flex items-center justify-center gap-2 group">
                Try Demo Instantly
                <Play className="w-4 h-4 group-hover:translate-x-0.5 transition" />
              </button>
            </Link>
            <Link href="/dashboard?demo=true">
              <button className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold text-base transition hover:bg-slate-850 flex items-center justify-center gap-2">
                Learn Mechanics
              </button>
            </Link>
          </div>
        </div>

        {/* Hero Interactive Terminal Demo */}
        <div className="flex-1 w-full max-w-xl relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-indigo-500/10 rounded-xl blur-xl opacity-80 pointer-events-none"></div>
          
          <div className="w-full rounded-xl border border-slate-800/80 bg-slate-950/90 shadow-2xl overflow-hidden glass-panel">
            <div className="bg-slate-900/60 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
                <span className="text-xs text-slate-500 font-mono ml-2">multi_agent_pipeline.sh</span>
              </div>
              <span className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider">demo</span>
            </div>
            
            <div className="p-5 font-mono text-xs md:text-sm space-y-3 min-h-[220px] flex flex-col justify-between">
              <div className="space-y-2">
                {demoStep === "idle" && (
                  <div className="text-slate-500 italic py-6 text-center">
                    Click the button below to simulate a live multi-agent QA run
                  </div>
                )}
                {demoLog.map((log, index) => {
                  let color = "text-slate-350";
                  if (log.startsWith("[Orchestrator]")) color = "text-purple-400";
                  if (log.includes("[Security Agent]")) color = "text-red-400";
                  if (log.includes("[Edge Case Agent]")) color = "text-yellow-400";
                  if (log.includes("completed")) color = "text-emerald-400";
                  return (
                    <motion.div 
                      key={index} 
                      initial={{ opacity: 0, x: -10 }} 
                      animate={{ opacity: 1, x: 0 }}
                      className={color}
                    >
                      {log}
                    </motion.div>
                  );
                })}
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-900/80">
                {demoStep !== "idle" && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                      <span>PIPELINE PROGRESS</span>
                      <span>{demoProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <motion.div 
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full" 
                        initial={{ width: 0 }}
                        animate={{ width: `${demoProgress}%` }}
                        transition={{ ease: "easeInOut" }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  {demoStep === "done" ? (
                    <button 
                      onClick={resetDemo}
                      className="px-4 py-2 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 transition text-slate-300 text-xs font-semibold"
                    >
                      Reset Simulator
                    </button>
                  ) : (
                    <button 
                      onClick={startDemo}
                      disabled={demoStep !== "idle"}
                      className={`px-4 py-2 rounded text-white text-xs font-semibold flex items-center gap-1.5 ${
                        demoStep !== "idle" 
                          ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                          : "bg-purple-600 hover:bg-purple-500 transition shadow-lg shadow-purple-600/20"
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Run Live Demo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="bg-slate-950/40 py-20 px-6 md:px-12 border-y border-slate-900 relative z-10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h3 className="text-2xl md:text-4xl font-bold">Why Hackathons & Engineers Choose TestGenie</h3>
            <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto">
              We leverage distinct specialized agents, yielding robust edge cases that single-prompt engines miss.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-800/80 bg-slate-900/20 glass-card-hover space-y-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-lg">Multi-Agent Workflow</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Orchestrates separate sub-agents for Security vulnerabilities, Business constraints, and Edge conditions. Output is synthesized into a single suite.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800/80 bg-slate-900/20 glass-card-hover space-y-4">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-lg">Risk & Vulnerability Audit</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Auto-scans and lists security holes such as missing headers, injection vectors, and unauthorized parameter leaks with severity warnings.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800/80 bg-slate-900/20 glass-card-hover space-y-4">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-lg">Edge Case Intelligence</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generates tricky scenarios including deep unicode arrays, decimal floating discrepancies, and buffer overflows.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800/80 bg-slate-900/20 glass-card-hover space-y-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Gauge className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-lg">Visual Coverage Analytics</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Presents real-time calculated coverage graphs representing Functional, Security, and Regression readiness, with AI Confidence scoring.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800/80 bg-slate-900/20 glass-card-hover space-y-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <FileCode2 className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-lg">1-Click Code Exports</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Allows export to standard testing frameworks. Directly download PyTest files, Jest JavaScript, Cypress files, or Postman collections.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800/80 bg-slate-900/20 glass-card-hover space-y-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-lg">QA Chat Assistant</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ask the built-in QA bot questions like "Write a performance load test script in k6" or "Refactor these tests for Cypress" with active history context.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-20 px-6 md:px-12 text-center max-w-4xl mx-auto space-y-6 relative z-10">
        <h3 className="text-3xl md:text-5xl font-extrabold text-white">Ready to Build Bulletproof Code?</h3>
        <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto">
          Skip manual testing preparation. Build, execute, and verify complete test suites using Gemini streaming.
        </p>
        <div className="pt-4">
          <Link href="/dashboard">
            <button className="px-8 py-3.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold transition shadow-xl shadow-purple-500/20 hover:shadow-purple-500/30">
              Launch Dashboard Now
            </button>
          </Link>
        </div>
      </section>

      {/* Footer copyright */}
      <footer className="w-full text-center py-6 border-t border-slate-900/80 text-[11px] text-slate-655 relative z-10 bg-slate-955/20">
        <span>© 2026 TestGenie AI. Built for the Ultimate Dev Hackathon. All rights reserved.</span>
      </footer>
    </div>
  );
}
