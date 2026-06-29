/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Cpu, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/40 py-10 px-4 md:px-8 max-w-7xl mx-auto rounded-t-3xl shadow-2xl">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-sm tracking-tight text-white">
              LifeSaver AI
            </span>
            <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">The Last-Minute Life Saver</p>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
          <span className="hover:text-indigo-400 transition-colors cursor-default">Privacy Protocol</span>
          <span className="hover:text-indigo-400 transition-colors cursor-default">Terms of Shield</span>
          <span className="hover:text-indigo-400 transition-colors cursor-default">Hackathon Credentials</span>
        </div>

        {/* Copyright */}
        <div className="text-center md:text-right text-[11px] text-slate-500 font-mono flex items-center gap-1.5">
          <span>© 2026 LifeSaver AI. Made with</span>
          <Heart className="w-3 h-3 text-red-500 fill-red-500 animate-pulse" />
          <span>for the Google AI Hackathon.</span>
        </div>
      </div>
    </footer>
  );
}
