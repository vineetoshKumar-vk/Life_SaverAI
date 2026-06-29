/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Brain, Calendar, Flame, MessageSquare, ShieldCheck, Zap } from "lucide-react";

export default function Features() {
  const capabilities = [
    {
      title: "AI Task Analyzer",
      desc: "Instant breakdown of task urgency, complexity, and specific stress vectors. Maps priority levels on a 100-point scale.",
      icon: <Brain className="w-5 h-5 text-indigo-400" />
    },
    {
      title: "Smart Daily Planner",
      desc: "Generates custom hour-by-hour focus timelines grouped across Morning, Afternoon, Evening, and Night, optimizing available study slots.",
      icon: <Calendar className="w-5 h-5 text-cyan-400" />
    },
    {
      title: "Immersive Focus Arena",
      desc: "Client-side acoustic synthesizer that plays programmatically synthesized low-frequency drone patterns to trigger alpha focus waves.",
      icon: <Zap className="w-5 h-5 text-orange-400" />
    },
    {
      title: "Atomic Habit Anchors",
      desc: "Tracks micro-habits, increments streaks, and provides proactive encouragement to secure daily consistency.",
      icon: <Flame className="w-5 h-5 text-red-400" />
    },
    {
      title: "Conversational Coach",
      desc: "Real-time, context-aware interactive advisor. Automatically takes your active tasks and guides you past executive dysfunction.",
      icon: <MessageSquare className="w-5 h-5 text-indigo-400" />
    },
    {
      title: "Deadline Risk Predictor",
      desc: "Intelligently classifies tasks into High, Medium, and Low risk thresholds and generates immediate, micro-actionable recovery plans.",
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />
    }
  ];

  return (
    <section id="features" className="py-20 px-4 md:px-8 max-w-7xl mx-auto space-y-12 relative">
      <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-mono text-indigo-300 uppercase tracking-wider">
          <Zap className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Core Capabilities</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
          An Elite Shield Against Ignored Deadlines
        </h2>
        <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
          LifeSaver AI isn't another silent checklist. It is an agentic, highly supportive workspace engineered to push you through heavy workloads.
        </p>
      </div>

      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {capabilities.map((item, idx) => (
          <div 
            key={idx} 
            className="bg-black/40 backdrop-blur-xl p-6 rounded-2xl border border-white/5 flex flex-col justify-between hover:border-indigo-500/20 hover:scale-101 transition-all duration-300 shadow-lg group relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent group-hover:via-indigo-500/30 transition-all"></div>
            
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                {item.icon}
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display font-semibold text-white text-base group-hover:text-indigo-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed font-sans font-light">
                  {item.desc}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[10px] text-indigo-400 font-mono mt-5 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
              <span>EXPLORE PROTOCOL</span>
              <span>→</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
