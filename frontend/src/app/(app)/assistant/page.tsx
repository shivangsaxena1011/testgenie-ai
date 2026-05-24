"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Bot, 
  User, 
  Trash2, 
  Terminal, 
  Copy, 
  Check, 
  Sparkles, 
  BookOpen, 
  HelpCircle,
  Code2
} from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Hello! I am your conversational TestGenie QA Assistant. I have loaded your workspace context. You can ask me to write customized tests, inject edge-case payloads, compile specialized load scripts, or review security weaknesses. What testing task can I perform for you today?"
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [streamedResponse, setStreamedResponse] = useState("");
  const [reqContext, setReqContext] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load context from sessionStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const context = sessionStorage.getItem("current_requirement_context");
      if (context) {
        setReqContext(context);
      }
    }
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamedResponse]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isSending) return;

    // Add user message to list
    const updatedMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(updatedMessages);
    setInputMessage("");
    setIsSending(true);
    setStreamedResponse("");

    try {
      // API call to stream chat endpoint
      const response = await fetch("http://localhost:8000/api/stream/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: updatedMessages.slice(1), // omit initial bot message
          new_message: text,
          requirement_context: reqContext
        })
      });

      if (!response.body) {
        throw new Error("No response body received.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.trim().startsWith("data: ")) {
            const dataStr = line.trim().substring(6);
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.type === "content") {
                setStreamedResponse(prev => prev + parsed.content);
              } else if (parsed.type === "done") {
                // Done event
              }
            } catch (err) {
              console.error("SSE parse error", err);
            }
          }
        }
      }

      // Add final accumulated response to message history
      setMessages(prev => [...prev, { role: "model" as const, content: streamedResponse || "I am finished analyzing your request." }]);
      setStreamedResponse("");
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: "model" as const, content: "I encountered a communication error. Please ensure the backend server is running." }]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "model",
        content: "Chat cleared. I am ready for new queries relating to your QA workspace."
      }
    ]);
    setStreamedResponse("");
  };

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const suggestionChips = [
    "Inject security SQL/XSS payloads",
    "Create a k6 concurrent performance script",
    "What edge-case validation limits are missing?",
    "Suggest Cypress tests for authentication flow"
  ];

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="px-8 py-4 border-b border-slate-800 bg-slate-950/20 flex items-center justify-between flex-shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wide">AI QA Assistant</h2>
            <span className="px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-[10px] text-purple-400 font-semibold uppercase">Conversational</span>
          </div>
          <p className="text-xs text-slate-500">Refine tests, suggest performance models, inspect OWASP holes.</p>
        </div>
        
        <button 
          onClick={handleClearChat}
          className="p-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-850 hover:text-red-400 text-slate-400 transition flex items-center gap-1.5 text-xs font-semibold"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Chat
        </button>
      </header>

      {/* Main chat window */}
      <div className="flex-1 p-6 md:p-8 flex flex-col md:flex-row gap-6 overflow-hidden">
        {/* Left Side: Chat screen (7/12) */}
        <div className="flex-1 flex flex-col bg-slate-950/30 border border-slate-850/80 rounded-xl overflow-hidden glass-panel h-full">
          {/* Messages container */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 text-xs leading-relaxed max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                  msg.role === "user" 
                    ? "bg-slate-900 border-slate-700 text-slate-355" 
                    : "bg-purple-950/40 border-purple-800/40 text-purple-400"
                }`}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={`p-4 rounded-xl border relative group ${
                  msg.role === "user" 
                    ? "bg-slate-900/50 border-slate-800 text-slate-300 rounded-tr-none" 
                    : "bg-slate-900/10 border-slate-850 text-slate-350 rounded-tl-none"
                }`}>
                  {/* Copy Button for code blocks or entire text */}
                  <button 
                    onClick={() => handleCopyText(msg.content, idx)}
                    className="absolute top-2 right-2 p-1 rounded bg-slate-950/50 border border-slate-850 text-slate-500 opacity-0 group-hover:opacity-100 hover:text-slate-300 transition"
                  >
                    {copiedIndex === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>

                  <pre className="whitespace-pre-wrap font-sans text-xs">{msg.content}</pre>
                </div>
              </div>
            ))}

            {/* Currently streaming token display */}
            {streamedResponse && (
              <div className="flex gap-3 text-xs leading-relaxed max-w-[85%] mr-auto">
                <div className="w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-800/40 flex items-center justify-center flex-shrink-0 text-purple-400">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-xl border bg-slate-900/10 border-slate-850 text-slate-350 rounded-tl-none">
                  <pre className="whitespace-pre-wrap font-sans text-xs">{streamedResponse}</pre>
                </div>
              </div>
            )}

            {isSending && !streamedResponse && (
              <div className="flex gap-3 text-xs leading-relaxed max-w-[85%] mr-auto">
                <div className="w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-800/40 flex items-center justify-center flex-shrink-0 text-purple-400">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-xl border bg-slate-900/10 border-slate-850 text-slate-550 italic flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
                  <span>Agent formulation active...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions chips */}
          <div className="px-6 py-2 flex flex-wrap gap-2 border-t border-slate-900 bg-slate-950/10 flex-shrink-0">
            {suggestionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip)}
                disabled={isSending}
                className="px-2.5 py-1 rounded-full border border-slate-850 bg-slate-900/40 hover:bg-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition text-[10px] font-semibold"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat entry input */}
          <div className="p-4 border-t border-slate-900 bg-slate-950/40 flex-shrink-0">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="relative flex items-center"
            >
              <input 
                type="text" 
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask assistant to inject payloads, write cypress scripts, find errors..."
                className="w-full bg-slate-950 border border-slate-850 focus:border-purple-550 rounded-lg pl-4 pr-12 py-3 text-xs text-slate-300 outline-none transition"
              />
              <button 
                type="submit"
                disabled={!inputMessage.trim() || isSending}
                className={`absolute right-2 p-2 rounded-lg text-white transition ${
                  !inputMessage.trim() || isSending 
                    ? "bg-slate-900 text-slate-655" 
                    : "bg-purple-650 hover:bg-purple-550"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Active Context Tracker (5/12) */}
        <div className="w-full md:w-80 space-y-6 flex flex-col h-full overflow-y-auto">
          {/* Active Context Panel */}
          <div className="glass-panel rounded-xl p-5 border border-slate-800/80 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
              <BookOpen className="w-4 h-4 text-purple-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-350">
                Workspace Context
              </h3>
            </div>
            
            {reqContext ? (
              <div className="space-y-3">
                <div className="p-2 bg-emerald-950/20 border border-emerald-900/30 rounded text-[10px] text-emerald-400 font-bold uppercase text-center">
                  Active Context Synced
                </div>
                <div className="rounded-lg bg-slate-950 border border-slate-900 p-3 font-mono text-[10px] text-slate-400 max-h-48 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                  {reqContext}
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  The AI QA Assistant automatically references this specification context to tailor responses.
                </p>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3 text-xs text-slate-600">
                <HelpCircle className="w-8 h-8 text-slate-800 mx-auto" />
                <p className="max-w-[200px] mx-auto leading-normal">
                  No active requirement context found. Paste specs on the Dashboard page to enable smart analysis.
                </p>
              </div>
            )}
          </div>

          {/* Quick Guide Card */}
          <div className="glass-panel rounded-xl p-5 border border-slate-850 space-y-4 bg-slate-900/10">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">QA CHEAT SHEET</span>
            <div className="space-y-3 text-xs">
              <div className="flex gap-2">
                <Code2 className="w-4 h-4 text-purple-450 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-300 block text-[11px]">Refactor Frameworks</span>
                  <span className="text-[10px] text-slate-500 leading-normal">Convert test assertions into Cucumber/Gherkin specifications.</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Terminal className="w-4 h-4 text-yellow-450 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-300 block text-[11px]">Generate Payloads</span>
                  <span className="text-[10px] text-slate-500 leading-normal">Ask for heavy SQL injection inputs, JWT tamper cases, or boundary dates.</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Sparkles className="w-4 h-4 text-emerald-450 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-300 block text-[11px]">Test Optimization</span>
                  <span className="text-[10px] text-slate-500 leading-normal">Ask the assistant: "What edge cases are missing from the current payment logic?"</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
