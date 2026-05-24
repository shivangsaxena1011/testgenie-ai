"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Play, 
  Terminal, 
  Download, 
  Copy, 
  Check, 
  Search, 
  ShieldAlert, 
  AlertTriangle, 
  Cpu, 
  Save, 
  FileCode2, 
  RefreshCw, 
  FileText,
  BookmarkCheck,
  Zap,
  Info
} from "lucide-react";

// Prebuilt demo templates info to load on click
import { TEMPLATES } from "@/lib/templates";

type Severity = "critical" | "high" | "medium" | "low";

interface TestCase {
  id: string;
  title: string;
  type: "functional" | "negative" | "security" | "edge_case";
  description: string;
  input: string;
  expected: string;
  reasoning: string;
  severity: Severity;
}

interface Risk {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  mitigation: string;
}

interface Coverage {
  functional: number;
  security: number;
  edge_case: number;
  regression: number;
}

interface Confidence {
  test_confidence: number;
  risk_confidence: number;
  coverage_confidence: number;
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Inputs state
  const [inputContent, setInputContent] = useState("");
  const [inputType, setInputType] = useState("text");
  const [projectName, setProjectName] = useState("My API Project");
  const [projectDesc, setProjectDesc] = useState("API endpoints validation test suite");
  
  // Streaming execution state
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeAgent, setActiveAgent] = useState("");
  const [agentProgressMsg, setAgentProgressMsg] = useState("");
  const [streamedRawJson, setStreamedRawJson] = useState("");
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  
  // Final parsed results
  const [summary, setSummary] = useState("");
  const [coverage, setCoverage] = useState<Coverage | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [exportSnippets, setExportSnippets] = useState<Record<string, string>>({});

  // View state
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSnippetLang, setActiveSnippetLang] = useState("jest");
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // Check URL params for template autoloading or recent project loading
  useEffect(() => {
    const projectId = searchParams.get("projectId");
    const newProject = searchParams.get("new");
    const demoMode = searchParams.get("demo");

    if (newProject) {
      handleClear();
      router.replace("/dashboard");
    } else if (projectId) {
      loadSavedProject(projectId);
    } else if (demoMode) {
      triggerInstantDemo();
    }
  }, [searchParams]);

  const loadSavedProject = async (id: string) => {
    try {
      setIsGenerating(true);
      setActiveAgent("Database Loader");
      setAgentProgressMsg("Retrieving generation run history from SQLite database...");
      
      const res = await fetch(`http://localhost:8000/api/projects/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProjectName(data.name);
        setProjectDesc(data.description);
        setInputType(data.input_type);
        setInputContent(data.input_content);
        
        if (data.generations && data.generations.length > 0) {
          const gen = data.generations[0];
          setTestCases(gen.test_cases);
          setCoverage(gen.coverage);
          setRisks(gen.risks);
          setConfidence(gen.confidence);
          setSummary(`Retrieved saved run from ${new Date(gen.created_at).toLocaleDateString()}`);
          
          // Generate snippets
          const snippets: Record<string, string> = {
            pytest: `import pytest\n# Saved pytest suite for ${data.name}\n`,
            jest: `describe('${data.name}', () => {\n  // Saved jest tests\n});`,
            cypress: `describe('${data.name}', () => {});`,
            postman: `{"info":{"name":"${data.name}"}, "item":[]}`
          };
          setExportSnippets(snippets);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
      setActiveAgent("");
    }
  };

  const handleClear = () => {
    setInputContent("");
    setInputType("text");
    setSummary("");
    setCoverage(null);
    setConfidence(null);
    setRisks([]);
    setTestCases([]);
    setExportSnippets({});
  };

  const loadTemplate = (key: keyof typeof TEMPLATES) => {
    const template = TEMPLATES[key];
    if (template) {
      setInputContent(template.content);
      setInputType(template.input_type);
      setProjectName(template.name);
      setProjectDesc(template.description);
    }
  };

  const triggerInstantDemo = async () => {
    loadTemplate("login_api");
    setProjectName("Login API (Demo)");
    await new Promise((r) => setTimeout(r, 200));
    // Trigger generation with template key to force mock streaming if gemini key is missing
    handleGenerate("login_api");
  };

  const handleGenerate = async (forcedTemplateKey?: string) => {
    if (!inputContent.trim()) return;

    setIsGenerating(true);
    setStreamedRawJson("");
    setSummary("");
    setCoverage(null);
    setConfidence(null);
    setRisks([]);
    setTestCases([]);
    setExportSnippets({});
    setGenerationLogs([]);

    // Determine if input matches any of our template contents to force high-fidelity stream
    let resolvedTemplateKey = forcedTemplateKey;
    if (!resolvedTemplateKey) {
      if (inputContent.includes("/auth/login") || inputContent.includes("Login API")) {
        resolvedTemplateKey = "login_api";
      } else if (inputContent.includes("payments/charge") || inputContent.includes("Payment API")) {
        resolvedTemplateKey = "payment_api";
      } else if (inputContent.includes("/cart/validate")) {
        resolvedTemplateKey = "checkout_flow";
      } else if (inputContent.includes("/accounts/transfer")) {
        resolvedTemplateKey = "banking_transfer";
      } else if (inputContent.includes("HttpOnly secure cookie")) {
        resolvedTemplateKey = "jwt_auth";
      }
    }

    try {
      const response = await fetch("http://localhost:8000/api/stream/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input_content: inputContent,
          input_type: inputType,
          template_key: resolvedTemplateKey || "login_api"
        })
      });

      if (!response.body) {
        throw new Error("No response body stream received.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        // Keep the last partial line in buffer
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.trim().startsWith("data: ")) {
            const dataStr = line.trim().substring(6);
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.type === "status") {
                setActiveAgent(parsed.agent);
                setAgentProgressMsg(parsed.message);
                setGenerationLogs(prev => [...prev, `[Agent: ${parsed.agent}] ${parsed.message}`]);
              } else if (parsed.type === "content") {
                setStreamedRawJson(prev => prev + parsed.content);
              } else if (parsed.type === "result") {
                // Final result payload
                const finalData = parsed.data;
                setSummary(finalData.summary || "Generations completed");
                setCoverage(finalData.coverage || { functional: 80, security: 70, edge_case: 75, regression: 70 });
                setConfidence(finalData.confidence || { test_confidence: 85, risk_confidence: 80, coverage_confidence: 85 });
                setRisks(finalData.risks || []);
                setTestCases(finalData.test_cases || []);
                setExportSnippets(finalData.export_snippets || {});
              }
            } catch (err) {
              console.error("Failed to parse SSE line JSON", err);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error streaming generation:", error);
      setAgentProgressMsg("Communication error. Please ensure FastAPI backend is running on port 8000.");
    } finally {
      setIsGenerating(false);
      setActiveAgent("");
      // Save input context to sessionStorage so QA Assistant can read it
      sessionStorage.setItem("current_requirement_context", inputContent);
    }
  };

  const handleSaveProject = async () => {
    if (testCases.length === 0) return;
    setIsSaving(true);
    setSaveStatus("");

    try {
      const payload = {
        name: projectName,
        description: projectDesc,
        input_type: inputType,
        input_content: inputContent,
        test_cases: testCases,
        coverage: coverage || { functional: 80, security: 70, edge_case: 75, regression: 70 },
        risks: risks,
        confidence: confidence || { test_confidence: 85, risk_confidence: 80, coverage_confidence: 85 }
      };

      const res = await fetch("http://localhost:8000/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSaveStatus("Project Saved!");
        // Dispatch event to trigger sidebar refresh
        window.dispatchEvent(new Event("project-saved"));
        setTimeout(() => setSaveStatus(""), 3000);
      } else {
        setSaveStatus("Failed to save");
      }
    } catch (e) {
      console.error(e);
      setSaveStatus("Server error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyCode = () => {
    const code = exportSnippets[activeSnippetLang] || "";
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadFile = async () => {
    const code = exportSnippets[activeSnippetLang] || "";
    try {
      const res = await fetch("http://localhost:8000/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format_type: activeSnippetLang,
          project_name: projectName,
          code_content: code
        })
      });

      if (res.ok) {
        // Retrieve filename from header
        const disposition = res.headers.get("Content-Disposition");
        let filename = `${projectName.toLowerCase().replace(/\s+/g, "_")}_tests.txt`;
        if (disposition && disposition.indexOf("filename=") !== -1) {
          filename = disposition.split("filename=")[1].replace(/"/g, "");
        }

        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error("Export download failed:", e);
    }
  };

  // Filters logic
  const filteredTests = testCases.filter(t => {
    const matchesCategory = filterType === "all" || t.type === filterType;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.reasoning.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Top Header */}
      <header className="px-8 py-4 border-b border-slate-800 bg-slate-950/20 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide">Workspace Dashboard</h2>
            <span className="px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-[10px] text-purple-400 font-semibold uppercase">Multi-Agent</span>
          </div>
          <p className="text-xs text-slate-500">Analyze inputs, configure agents, calculate coverage limits.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={triggerInstantDemo}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-500/10 hover:shadow-purple-500/25 transition duration-150 flex items-center gap-2"
          >
            <Zap className="w-3.5 h-3.5 fill-white" />
            Try Demo Instantly
          </button>
          
          <button 
            onClick={handleSaveProject}
            disabled={testCases.length === 0 || isSaving}
            className={`px-4 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
              testCases.length === 0 
                ? "border-slate-850 bg-slate-900/30 text-slate-600 cursor-not-allowed" 
                : "border-slate-800 bg-slate-900 hover:bg-slate-850 hover:border-slate-700 text-slate-300"
            }`}
          >
            {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            {saveStatus || "Save Run"}
          </button>
        </div>
      </header>

      {/* Main Workspace Split Layout */}
      <div className="flex-1 p-6 md:p-8 grid grid-cols-1 xl:grid-cols-12 gap-6 overflow-y-auto">
        {/* Left column: Input and config (width 5/12) */}
        <div className="xl:col-span-5 space-y-6 flex flex-col">
          {/* Requirement Input Form */}
          <div className="glass-panel rounded-xl p-5 border border-slate-800/80 flex flex-col flex-1 min-h-[450px]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-400" />
                Input Specifications
              </span>
              <div className="flex gap-1.5 bg-slate-900/60 p-0.5 rounded border border-slate-850">
                {["text", "swagger", "code"].map((type) => (
                  <button 
                    key={type}
                    onClick={() => setInputType(type)}
                    className={`px-2 py-1 rounded text-[10px] uppercase font-bold transition ${
                      inputType === type ? "bg-purple-650 text-white" : "text-slate-500 hover:text-slate-350"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Selector dropdown */}
            <div className="mb-4">
              <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Prebuilt Quick Templates</label>
              <select 
                onChange={(e) => loadTemplate(e.target.value as keyof typeof TEMPLATES)}
                defaultValue=""
                className="w-full bg-slate-900 border border-slate-850 rounded p-2 text-xs text-slate-350 focus:border-purple-500 outline-none"
              >
                <option value="" disabled>-- Load Template --</option>
                <option value="login_api">Login API (Swagger JSON)</option>
                <option value="payment_api">Payment API Gateway (Requirements text)</option>
                <option value="checkout_flow">E-commerce Checkout Flow (Frontend flow description)</option>
                <option value="banking_transfer">Banking Transfer API (Python FastAPI Backend Code)</option>
                <option value="jwt_auth">Authentication System (Security details)</option>
              </select>
            </div>

            {/* Project info input */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Project Name</label>
                <input 
                  type="text" 
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-300 focus:border-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Description</label>
                <input 
                  type="text" 
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-300 focus:border-purple-500 outline-none"
                />
              </div>
            </div>

            {/* Editor Area */}
            <div className="relative flex-1 flex flex-col min-h-[220px]">
              <textarea 
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
                placeholder={
                  inputType === "swagger" 
                    ? "Paste your Swagger / OpenAPI JSON spec here..." 
                    : inputType === "code" 
                    ? "Paste your backend controller, handler or class code here..." 
                    : "Describe the system behavior, validation rules or API endpoints..."
                }
                className="w-full flex-1 p-4 rounded-lg bg-slate-950 border border-slate-850 text-slate-300 text-xs font-mono resize-none focus:border-purple-550/80 outline-none overflow-y-auto leading-relaxed"
              />
              {inputContent.trim().length === 0 && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6 text-center text-xs text-slate-600">
                  <div className="max-w-[250px] space-y-2">
                    <Info className="w-5 h-5 mx-auto text-slate-700" />
                    <span>Choose a template above or paste requirements/specifications to begin.</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <button 
                onClick={handleClear}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-350 transition"
              >
                Reset Layout
              </button>
              <button 
                onClick={() => handleGenerate()}
                disabled={!inputContent.trim() || isGenerating}
                className={`flex-1 py-2.5 rounded-lg text-white text-xs font-bold shadow-lg shadow-purple-650/20 hover:shadow-purple-650/30 flex items-center justify-center gap-2 transition duration-200 ${
                  !inputContent.trim() || isGenerating 
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed shadow-none" 
                    : "bg-purple-650 hover:bg-purple-550"
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Generating Stream...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    Execute Multi-Agent Flow
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Results, progress, details (width 7/12) */}
        <div className="xl:col-span-7 space-y-6 flex flex-col">
          {/* Real-time agentic progress logs */}
          {isGenerating && (
            <div className="glass-panel rounded-xl p-5 border border-purple-950/40 bg-purple-950/5 relative overflow-hidden animate-pulse">
              <div className="absolute top-0 right-0 p-2">
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block animate-ping"></span>
              </div>
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest block mb-2">
                Multi-Agent Stream Pipelines Active
              </span>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-900/30 border border-purple-500/20 flex items-center justify-center text-purple-450">
                  <Cpu className="w-5 h-5 animate-spin" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300">Active Agent: {activeAgent || "Orchestrator"}</h4>
                  <p className="text-[11px] text-slate-500">{agentProgressMsg}</p>
                </div>
              </div>
              {/* Dynamic steps tracker */}
              <div className="mt-4 grid grid-cols-5 gap-2 text-[9px] uppercase font-bold text-center">
                {[
                  { name: "Parser", key: "Requirement Analyzer" },
                  { name: "Security", key: "Security Testing Agent" },
                  { name: "EdgeCase", key: "Edge Case Agent" },
                  { name: "Coverage", key: "Coverage Analysis Agent" },
                  { name: "Exporter", key: "Export Agent" }
                ].map((step, idx) => {
                  const isActive = activeAgent === step.key;
                  const isDone = generationLogs.some(log => log.includes(step.key)) && !isActive;
                  return (
                    <div 
                      key={step.name} 
                      className={`p-1.5 rounded border transition-colors ${
                        isActive 
                          ? "bg-purple-900/30 border-purple-500 text-purple-400 font-semibold" 
                          : isDone 
                          ? "bg-emerald-950/20 border-emerald-800 text-emerald-400" 
                          : "bg-slate-900/40 border-slate-850 text-slate-600"
                      }`}
                    >
                      {step.name}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Shimmer loaders if generating but no final output */}
          {isGenerating && testCases.length === 0 && (
            <div className="space-y-4 flex-1">
              <div className="grid grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="glass-panel border border-slate-800 rounded-lg p-4 h-24 shimmer-anim" />
                ))}
              </div>
              <div className="glass-panel border border-slate-800 rounded-xl p-5 h-64 shimmer-anim" />
            </div>
          )}

          {/* Finished results display */}
          {testCases.length > 0 && (
            <>
              {/* Summary Banner */}
              {summary && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-800/80 bg-slate-900/20 text-xs text-slate-350">
                  <BookmarkCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{summary}</span>
                </div>
              )}

              {/* Analytics Metrics Cards (SVG Progress rings to guarantee no Next.js hydration issues) */}
              {coverage && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Functional", val: coverage.functional, color: "text-purple-400", border: "stroke-purple-500" },
                    { label: "Security", val: coverage.security, color: "text-red-400", border: "stroke-red-500" },
                    { label: "Edge Case", val: coverage.edge_case, color: "text-yellow-400", border: "stroke-yellow-500" },
                    { label: "Regression", val: coverage.regression, color: "text-indigo-400", border: "stroke-indigo-500" }
                  ].map((ring) => {
                    const radius = 28;
                    const circ = 2 * Math.PI * radius;
                    const strokeDashoffset = circ - (ring.val / 100) * circ;
                    return (
                      <div key={ring.label} className="glass-panel rounded-xl p-4 border border-slate-800/80 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{ring.label}</span>
                          <h4 className="text-xl font-extrabold text-slate-200 mt-1">{ring.val}%</h4>
                        </div>
                        <div className="relative w-14 h-14">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="28" cy="28" r={radius} className="stroke-slate-900 fill-transparent" strokeWidth="4" />
                            <circle 
                              cx="28" 
                              cy="28" 
                              r={radius} 
                              className={`fill-transparent ${ring.border} transition-all duration-1000`} 
                              strokeWidth="4" 
                              strokeDasharray={circ}
                              strokeDashoffset={strokeDashoffset}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-400">
                            {ring.val}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Advanced: Confidence Scores block */}
              {confidence && (
                <div className="glass-panel rounded-xl p-4 border border-slate-800/80 grid grid-cols-3 gap-6 bg-slate-950/20 text-xs">
                  {[
                    { label: "Test Accuracy", val: confidence.test_confidence, color: "bg-purple-650" },
                    { label: "Risk Precision", val: confidence.risk_confidence, color: "bg-red-550" },
                    { label: "Coverage Logic", val: confidence.coverage_confidence, color: "bg-indigo-650" }
                  ].map(score => (
                    <div key={score.label} className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold">
                        <span>{score.label}</span>
                        <span>{score.val}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                        <div className={`h-full ${score.color}`} style={{ width: `${score.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Risk Detection Panel */}
              {risks.length > 0 && (
                <div className="glass-panel rounded-xl p-5 border border-slate-800/80 space-y-4 bg-slate-950/10">
                  <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-350">
                      Security & Compliance Risks Detected
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-red-950/50 border border-red-900/50 text-[10px] font-bold text-red-400 uppercase ml-auto">
                      {risks.length} threats
                    </span>
                  </div>

                  <div className="space-y-3">
                    {risks.map((risk) => (
                      <div key={risk.id} className="p-3.5 rounded-lg bg-slate-900/40 border border-slate-850/50 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-200 flex items-center gap-2">
                            <span className="text-[10px] text-slate-500 font-mono">{risk.id}</span>
                            {risk.title}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                            risk.severity === "critical" 
                              ? "bg-red-500/10 border border-red-500/30 text-red-400" 
                              : risk.severity === "high" 
                              ? "bg-orange-500/10 border border-orange-500/30 text-orange-400"
                              : risk.severity === "medium"
                              ? "bg-yellow-500/10 border border-yellow-500/30 text-yellow-450"
                              : "bg-blue-500/10 border border-blue-500/30 text-blue-400"
                          }`}>
                            {risk.severity}
                          </span>
                        </div>
                        <p className="text-slate-450 leading-relaxed text-[11px]">{risk.description}</p>
                        <div className="p-2 bg-slate-950/60 rounded border border-slate-900 text-[11px] flex gap-2">
                          <span className="text-emerald-400 font-bold">Mitigate:</span>
                          <span className="text-slate-400">{risk.mitigation}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Main Test Case Results Viewer & Exporter */}
              <div className="glass-panel rounded-xl p-5 border border-slate-800/80 flex-1 flex flex-col space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-350">
                    Generated Test Cases ({filteredTests.length})
                  </span>
                  
                  {/* Category Filter buttons */}
                  <div className="flex flex-wrap gap-1 bg-slate-900/60 p-0.5 rounded border border-slate-850">
                    {[
                      { val: "all", label: "All" },
                      { val: "functional", label: "Func" },
                      { val: "negative", label: "Neg" },
                      { val: "security", label: "Sec" },
                      { val: "edge_case", label: "Edge" }
                    ].map((btn) => (
                      <button
                        key={btn.val}
                        onClick={() => setFilterType(btn.val)}
                        className={`px-2 py-1 rounded text-[10px] uppercase font-bold transition ${
                          filterType === btn.val ? "bg-purple-650 text-white" : "text-slate-500 hover:text-slate-350"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-650 absolute left-3 top-2.5" />
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search test names, steps, inputs or reasonings..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-300 focus:border-purple-550 outline-none"
                  />
                </div>

                {/* Test case cards list */}
                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  {filteredTests.length > 0 ? (
                    filteredTests.map((tc) => (
                      <div key={tc.id} className="p-4 rounded-xl border border-slate-850/80 bg-slate-900/20 space-y-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-200 flex items-center gap-2">
                            <span className="text-[10px] text-slate-500 font-mono">{tc.id}</span>
                            {tc.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-850 text-[9px] uppercase font-semibold text-slate-400">
                              {tc.type}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-bold ${
                              tc.severity === "critical" || tc.severity === "high" ? "text-red-400" : "text-yellow-550"
                            }`}>
                              {tc.severity}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-slate-400 text-[11px] leading-relaxed">{tc.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-[10px] bg-slate-950/70 p-3 rounded-lg border border-slate-900">
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Inputs / Parameters</span>
                            <pre className="text-purple-300 overflow-x-auto whitespace-pre-wrap">{tc.input}</pre>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Expected Output</span>
                            <pre className="text-emerald-300 overflow-x-auto whitespace-pre-wrap">{tc.expected}</pre>
                          </div>
                        </div>

                        {/* Why this test exists (Reasoning logic) */}
                        <div className="p-3 bg-purple-950/10 rounded-lg border border-purple-900/20 text-[11px] flex gap-2">
                          <AlertTriangle className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          <div>
                            <span className="font-semibold text-slate-350 block mb-0.5">AI QA Reasoning:</span>
                            <span className="text-slate-400">{tc.reasoning}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-slate-500 py-6 text-xs italic">No matching test cases found.</div>
                  )}
                </div>

                {/* Exporter snippet view */}
                {Object.keys(exportSnippets).length > 0 && (
                  <div className="border-t border-slate-900 pt-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
                        <FileCode2 className="w-4 h-4 text-purple-400" />
                        Export Center
                      </span>
                      <div className="flex gap-1 bg-slate-950/80 p-0.5 rounded border border-slate-850">
                        {Object.keys(exportSnippets).map(lang => (
                          <button
                            key={lang}
                            onClick={() => setActiveSnippetLang(lang)}
                            className={`px-2 py-1 rounded text-[10px] uppercase font-bold transition ${
                              activeSnippetLang === lang ? "bg-purple-650 text-white" : "text-slate-500 hover:text-slate-350"
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="relative rounded-lg border border-slate-850 overflow-hidden bg-slate-950">
                      <div className="bg-slate-900/60 px-4 py-2 border-b border-slate-850/60 flex justify-between items-center text-[10px]">
                        <span className="font-mono text-slate-500 uppercase">{activeSnippetLang} code</span>
                        <div className="flex gap-2">
                          <button 
                            onClick={handleCopyCode}
                            className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            {isCopied ? "Copied" : "Copy"}
                          </button>
                          <button 
                            onClick={handleDownloadFile}
                            className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </button>
                        </div>
                      </div>
                      <pre className="p-4 font-mono text-[10px] md:text-xs overflow-x-auto text-slate-300 max-h-48 leading-relaxed">
                        {exportSnippets[activeSnippetLang] || ""}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import { Suspense } from "react";

export default function Dashboard() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen text-xs text-slate-550 gap-2 bg-[#030014]">
        <RefreshCw className="w-5 h-5 animate-spin text-purple-500" />
        <span>Synchronizing QA Workspace...</span>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
