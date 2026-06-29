/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, Brain, Clock, ShieldAlert, ChevronRight, Zap, Play } from "lucide-react";

interface HeroProps {
  onQuickAdd: (taskTitle: string) => void;
  onScrollTo: (id: string) => void;
}

export default function Hero({ onQuickAdd, onScrollTo }: HeroProps) {
  const [quickInput, setQuickInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onQuickAdd(quickInput);
    setQuickInput("");
  };

  return (
    <section id="hero" className="relative min-h-screen pt-32 pb-20 flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Background Neon Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] animate-pulse-glow pointer-events-none"></div>
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[80px] animate-pulse-glow pointer-events-none" style={{ animationDelay: "2s" }}></div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Launch Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 border border-white/5 backdrop-blur-xl text-xs text-indigo-300 font-mono mb-8 hover:border-indigo-500/30 transition-colors">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" style={{ animationDuration: '4s' }} />
          <span>The Emergency Productivity Agent for Heavy Workloads</span>
        </div>

        {/* Dynamic Premium Header */}
        <h1 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl tracking-tight text-white mb-6 leading-[1.1]">
          Deadlines are <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-cyan-400">
            closer than they appear.
          </span>
        </h1>

        {/* Compelling Subtext */}
        <p className="text-base sm:text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-sans font-light">
          Stop ignoring warning notifications. LifeSaver AI is an intelligent productivity agent that analyzes your goals, maps risks, generates step-by-step schedules, and coaches you past overwhelm.
        </p>

        {/* Quick Add Form - High Interactivity */}
        <form 
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto w-full bg-black/40 backdrop-blur-xl p-2 rounded-2xl md:rounded-3xl flex flex-col sm:flex-row gap-2 border border-white/10 shadow-2xl mb-12 hover:border-indigo-500/20 transition-all group"
          id="hero-quick-form"
        >
          <div className="flex-1 flex items-center gap-3 px-3 py-2 sm:py-0">
            <Brain className="w-5 h-5 text-indigo-400 flex-shrink-0 animate-pulse" />
            <input 
              type="text"
              placeholder="What are you panicking about? (e.g. Finish assignment tomorrow, Prep interview today)"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              className="w-full bg-transparent border-none text-white text-sm md:text-base focus:ring-0 focus:outline-none placeholder-slate-400"
              id="hero-quick-input"
            />
          </div>
          <button 
            type="submit"
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl md:rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-indigo-600/20 cursor-pointer"
            id="hero-quick-submit"
          >
            <span>Analyze Task</span>
            <Zap className="w-4 h-4 fill-white" />
          </button>
        </form>

        {/* Action Suggestion Tags */}
        <div className="flex flex-wrap justify-center items-center gap-3 mb-16 text-xs text-slate-400 font-mono">
          <span>Try:</span>
          {["Prep final interview Sunday", "Write business proposal today", "Math homework tomorrow at 5PM"].map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setQuickInput(sample)}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-white/15 hover:bg-white/10 text-slate-300 transition-all cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Real-Time Micro Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { label: "Anxiety Drop", value: "89%", desc: "Reported by users" },
            { label: "Submissions On-Time", value: "98.4%", desc: "No deadlines missed" },
            { label: "AI Directives Issued", value: "124,500+", desc: "Actionable steps" },
            { label: "Focused Study Blocks", value: "48,200h", desc: "Optimized time" },
          ].map((stat, idx) => (
            <div 
              key={idx} 
              className="bg-black/40 backdrop-blur-xl p-5 rounded-2xl flex flex-col justify-center items-center text-center border border-white/5 group hover:border-indigo-500/20 hover:scale-102 transition-all"
            >
              <span className="text-2xl md:text-3xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-200">
                {stat.value}
              </span>
              <span className="text-xs font-semibold text-indigo-300 font-mono mt-1.5 uppercase tracking-wider">
                {stat.label}
              </span>
              <span className="text-[10px] text-slate-400 font-sans mt-0.5">
                {stat.desc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
