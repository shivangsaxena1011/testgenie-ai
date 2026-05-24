"use client";

import { useState } from "react";
import { 
  Cpu, 
  Layers, 
  ShieldAlert, 
  Zap, 
  Gauge, 
  FileCode2, 
  ArrowRight, 
  Sparkles,
  GitFork,
  Workflow
} from "lucide-react";

interface AgentDetail {
  name: string;
  role: string;
  icon: any;
  color: string;
  borderColor: string;
  promptGoal: string;
  sampleInput: string;
  sampleOutput: string;
}

export default function ArchitecturePage() {
  const [selectedAgent, setSelectedAgent] = useState<number>(0);

  const agents: AgentDetail[] = [
    {
      name: "Requirement Analyzer Agent",
      role: "Structural Schema & Business Rule Parser",
      icon: Layers,
      color: "from-purple-500/20 to-purple-900/10 text-purple-400",
      borderColor: "border-purple-500/30 hover:border-purple-500/60",
      promptGoal: "Extract all structural paths, query inputs, payload formats, and explicit business logic rules. Establish positive baseline criteria.",
      sampleInput: "API specifications or description text.",
      sampleOutput: "{ endpoints: [{ path: '/api/v1/login', method: 'POST', body: ['email', 'password'] }] }"
    },
    {
      name: "Security Testing Agent",
      role: "Vulnerability Auditor & Penetration Scanner",
      icon: ShieldAlert,
      color: "from-red-500/20 to-red-900/10 text-red-400",
      borderColor: "border-red-500/30 hover:border-red-500/60",
      promptGoal: "Audit inputs for SQL/NoSQL injections, cross-site scripting (XSS), missing authorization headers, token validation vulnerabilities, and rate limit failures.",
      sampleInput: "Extracted endpoints list + data formats.",
      sampleOutput: "Generating 'SQL injection in email field' with expected: HTTP 400 or HTTP 401 Unauthorized."
    },
    {
      name: "Edge Case Agent",
      role: "Boundary Limitation & Precision Tester",
      icon: Zap,
      color: "from-yellow-500/20 to-yellow-900/10 text-yellow-405",
      borderColor: "border-yellow-500/30 hover:border-yellow-500/60",
      promptGoal: "Generate inputs probing boundary numbers (e.g., negative values, min limits), unicode local strings, extreme sizing buffers, empty fields, and duplicate transaction states.",
      sampleInput: "Business rules constraints (e.g., limit daily amount).",
      sampleOutput: "Testing daily limit: Amount = 50001 (limit = 50000). Expected: HTTP 400 Bad Request."
    },
    {
      name: "Coverage Analysis Agent",
      role: "Logic Coverage & Accuracy Analyst",
      icon: Gauge,
      color: "from-emerald-500/20 to-emerald-900/10 text-emerald-400",
      borderColor: "border-emerald-500/30 hover:border-emerald-500/60",
      promptGoal: "Compare generated test suites against requirements to compute coverage percentages. Calculate overall execution confidence matrices.",
      sampleInput: "Compiled draft test suite + requirements.",
      sampleOutput: "Functional: 92%, Security: 85%, Edge cases: 80%."
    },
    {
      name: "Export Agent",
      role: "Language Synthesizer & Code Formatter",
      icon: FileCode2,
      color: "from-indigo-500/20 to-indigo-900/10 text-indigo-400",
      borderColor: "border-indigo-500/30 hover:border-indigo-500/60",
      promptGoal: "Transform raw test scenarios into valid executable script blocks for PyTest (python), Jest (js), Cypress (js), and Postman JSON collection syntax.",
      sampleInput: "Final aggregated test case schemas.",
      sampleOutput: "import pytest\\ndef test_api():\\n    response = requests.post(...)"
    }
  ];

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide">AI Agentic Architecture</h2>
          <span className="px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-[10px] text-purple-400 font-semibold uppercase">Engine Mechanics</span>
        </div>
        <p className="text-xs text-slate-500">Learn how five distinct sub-agents orchestrate to build production-grade tests.</p>
      </div>

      {/* Visual Workflow Flow Diagram */}
      <div className="glass-panel border border-slate-800/80 rounded-xl p-8 bg-slate-950/20 space-y-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3">
          <Workflow className="w-5 h-5 text-slate-700" />
        </div>
        
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center">
          TestGenie Agent Execution Pipeline
        </h3>

        {/* Node Connection Flow (Tailwind + Flex) */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-6 xl:gap-2 max-w-5xl mx-auto pt-4">
          {/* Node 1: Input */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 w-44 text-center space-y-1.5 flex-shrink-0 relative">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Stage 1</span>
            <h4 className="text-xs font-bold text-slate-350">Specifications Input</h4>
            <p className="text-[9px] text-slate-550 leading-normal">Requirements text, Swagger JSON or backend code.</p>
          </div>

          <ArrowRight className="w-5 h-5 text-slate-700 rotate-90 xl:rotate-0" />

          {/* Node 2: Coordinator */}
          <div className="p-4 rounded-xl border border-purple-900/40 bg-purple-950/5 w-48 text-center space-y-1.5 flex-shrink-0 relative">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-purple-650 px-2 py-0.5 rounded text-[8px] text-white font-bold uppercase">
              Orchestrator
            </div>
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block mt-1">Stage 2</span>
            <h4 className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-purple-450" />
              Multi-Agent Manager
            </h4>
            <p className="text-[9px] text-slate-500 leading-normal">Initializes tasks, parses formats, launches agents.</p>
          </div>

          <ArrowRight className="w-5 h-5 text-slate-700 rotate-90 xl:rotate-0" />

          {/* Node 3: Parallel Agents Stack */}
          <div className="flex flex-col gap-2 w-52 flex-shrink-0 border-l border-r border-slate-900 py-2 px-3">
            <div className="text-[9px] font-bold text-slate-500 text-center uppercase tracking-widest mb-1">
              Parallel Execution
            </div>
            {agents.slice(0, 4).map((agent, index) => {
              const Icon = agent.icon;
              return (
                <div 
                  key={index}
                  onClick={() => setSelectedAgent(index)}
                  className={`flex items-center gap-2 p-2 rounded border text-[10px] cursor-pointer transition ${
                    selectedAgent === index 
                      ? "bg-purple-950/20 border-purple-500/30 text-purple-450 font-semibold" 
                      : "bg-slate-900/30 border-slate-850/50 hover:bg-slate-900/50 text-slate-400"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{agent.name.split(" ")[0]} Agent</span>
                </div>
              );
            })}
          </div>

          <ArrowRight className="w-5 h-5 text-slate-700 rotate-90 xl:rotate-0" />

          {/* Node 4: Aggregator */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 w-44 text-center space-y-1.5 flex-shrink-0 relative">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Stage 3</span>
            <h4 className="text-xs font-bold text-slate-350">Aggregate Suite</h4>
            <p className="text-[9px] text-slate-550 leading-normal">Merges results, validates structures, orders severity.</p>
          </div>

          <ArrowRight className="w-5 h-5 text-slate-700 rotate-90 xl:rotate-0" />

          {/* Node 5: Output */}
          <div className="p-4 rounded-xl border border-emerald-900/30 bg-emerald-950/5 w-44 text-center space-y-1.5 flex-shrink-0 relative">
            <span className="text-[10px] font-bold text-emerald-405 uppercase tracking-wider block">Stage 4</span>
            <h4 className="text-xs font-bold text-slate-300">Synth Code Scripts</h4>
            <p className="text-[9px] text-slate-500 leading-normal">Creates downloadable Jest, PyTest & Postman suites.</p>
          </div>
        </div>
      </div>

      {/* Interactive Detail Explorer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Agent selection cards list (5/12) */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block px-1">Select Agent to Inspect</span>
          {agents.map((agent, index) => {
            const Icon = agent.icon;
            const isSelected = selectedAgent === index;
            return (
              <div 
                key={agent.name}
                onClick={() => setSelectedAgent(index)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between ${
                  isSelected 
                    ? "bg-purple-950/20 border-purple-500/40 shadow-lg shadow-purple-500/5" 
                    : "bg-slate-900/20 border-slate-850 hover:bg-slate-900/40 hover:border-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-tr ${agent.color} border border-white/5 flex items-center justify-center`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{agent.name}</h4>
                    <span className="text-[10px] text-slate-500 leading-normal block truncate max-w-[200px]">{agent.role}</span>
                  </div>
                </div>
                <ArrowRight className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isSelected ? "translate-x-1 text-purple-400" : ""}`} />
              </div>
            );
          })}
        </div>

        {/* Right Side: Agent details card details panel (7/12) */}
        <div className="lg:col-span-7">
          <div className="glass-panel border border-slate-800/80 rounded-xl p-6 bg-slate-900/5 min-h-[380px] flex flex-col justify-between">
            {/* Header info */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-900 pb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-950/40 border border-purple-800/40 flex items-center justify-center text-purple-400">
                  {(() => {
                    const SelectedIcon = agents[selectedAgent].icon;
                    return <SelectedIcon className="w-5 h-5" />;
                  })()}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-250">{agents[selectedAgent].name}</h3>
                  <span className="text-[11px] text-slate-500 block">{agents[selectedAgent].role}</span>
                </div>
              </div>

              {/* Prompt goal details */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Prompt Engineering Goal</span>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  {agents[selectedAgent].promptGoal}
                </p>
              </div>

              {/* Sample pipeline input / output logs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Target Inputs</span>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg font-mono text-[9px] text-slate-400 min-h-[80px]">
                    {agents[selectedAgent].sampleInput}
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Synthesized Output Schema</span>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg font-mono text-[9px] text-purple-300 min-h-[80px] whitespace-pre-wrap leading-normal">
                    {agents[selectedAgent].sampleOutput}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer tips */}
            <div className="mt-6 p-3 bg-purple-950/15 rounded-lg border border-purple-900/20 text-[10px] text-slate-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0" />
              <span>
                TestGenie combines each sub-agent response and validates constraints before emitting code snippets.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
