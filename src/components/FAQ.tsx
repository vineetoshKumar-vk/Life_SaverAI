/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";

interface FAQItemProps {
  question: string;
  answer: string;
  key?: React.Key;
}

function FAQItem({ question, answer }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/5 overflow-hidden transition-all hover:border-white/10 shadow-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4.5 text-left flex justify-between items-center gap-4 text-white hover:text-indigo-300 transition-colors cursor-pointer"
      >
        <span className="font-display font-medium text-sm sm:text-base">{question}</span>
        {isOpen ? <ChevronUp className="w-4 h-4 text-indigo-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
      </button>
      {isOpen && (
        <div className="px-6 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans border-t border-white/5 pt-3.5">
          {answer}
        </div>
      )}
    </div>
  );
}

export default function FAQ() {
  const faqData = [
    {
      question: "How is LifeSaver AI different from standard reminder apps?",
      answer: "Standard applications only notify you when a deadline is already missed or minutes away, offering no tactical support. LifeSaver AI is a proactive planning companion. It evaluates the complexity of your backlog, analyzes temporal risks, breaks down mountain-sized assignments into byte-sized action steps, programmatically maps out optimal study timelines, and coaches you past stress and anxiety."
    },
    {
      question: "What is the Focus Arena bio-acoustic frequency system?",
      answer: "Rather than relying on static external audio links that fail to stream, the Focus Arena features a client-side synthesizer. Using the native Web Audio API, we programmatically generate customized focus soundscapes like deep grounding low-frequency sweeps (Drone) or pinkish white noise frequencies (Space). These stimulate alpha brainwave frequencies to promote deep concentration."
    },
    {
      question: "How does the AI Task Analyzer calculate Risk and Priority?",
      answer: "When you add a task, Gemini evaluates your task title, category, and requested energy levels relative to the current live clock. By analyzing the estimated workload hours relative to available focus slots and distance to the target deadline, the AI calculates realistic Risk Scores, Urgency Levels, and completion probabilities so you know exactly where to allocate your focus."
    },
    {
      question: "Is my personal data or key exposed?",
      answer: "Absolutely not. LifeSaver AI is built with a secure, full-stack Express + Vite architecture. All sensitive Google Gemini API interactions are executed strictly on the backend, ensuring your credentials are kept completely safe."
    }
  ];

  return (
    <section id="faq" className="py-20 px-4 md:px-8 max-w-4xl mx-auto relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="text-center space-y-3 mb-12">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-mono text-cyan-300 uppercase tracking-wider">
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>General FAQ</span>
        </div>
        <h2 className="text-3xl font-display font-bold text-white tracking-tight">
          Got Questions? We Have Answers
        </h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Explore the tactical intelligence under the hood of your Last-Minute Life Saver.
        </p>
      </div>

      <div className="space-y-4">
        {faqData.map((item, idx) => (
          <FAQItem key={idx} question={item.question} answer={item.answer} />
        ))}
      </div>
    </section>
  );
}
