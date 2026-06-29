/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Brain, ArrowDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task } from "../types";

interface Message {
  role: "user" | "coach";
  content: string;
}

interface ChatWidgetProps {
  tasks: Task[];
}

export default function ChatWidget({ tasks }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "coach", content: "I am LifeSaver AI. Tell me what's overwhelming you right now, and let's craft an immediate emergency action plan." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    if (!textToSend) setInput("");

    // Append user message
    const updatedMessages = [...messages, { role: "user", content: text } as Message];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({
            role: m.role === "user" ? "user" : "model",
            content: m.content
          })),
          tasks,
          current_time: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Failed to chat with coach");
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: "coach", content: data.content || "I am processing your schedule parameters." }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: "coach", content: "Connection to the coach was disrupted. I will continue to shield your deadlines locally." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSend(suggestion);
  };

  const suggestions = [
    "I feel overwhelmed by my workload.",
    "Prioritize my today backlog.",
    "I have 3 hours left, what do I do?"
  ];

  return (
    <>
      {/* Floating launcher button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer group"
          id="chat-trigger-btn"
        >
          <MessageSquare className="w-6 h-6 animate-pulse group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
          </span>
        </button>
      </div>

      {/* Conversational Drawer Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-6 right-6 z-50 w-[350px] sm:w-[400px] h-[550px] bg-[#0a0a0c] rounded-2xl border border-white/5 shadow-2xl flex flex-col overflow-hidden text-sm"
            id="chat-companion-drawer"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 bg-slate-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white font-display">LifeSaver Coach</h3>
                  <span className="text-[10px] font-mono text-cyan-400">Emergency Protocol Active</span>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                id="chat-close-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Stream */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-slate-300">
              {messages.map((msg, index) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={index}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed text-xs shadow-md ${
                        isUser
                          ? "bg-indigo-600 text-white rounded-tr-none"
                          : "bg-white/5 border border-white/5 text-slate-100 rounded-tl-none"
                      }`}
                    >
                      {!isUser && (
                        <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-indigo-300 mb-1">
                          <Sparkles className="w-3 h-3 text-cyan-400" />
                          <span>LifeSaver AI</span>
                        </div>
                      )}
                      <p>{msg.content}</p>
                    </div>
                  </div>
                );
              })}

              {/* Loader */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/5 text-slate-100 rounded-2xl rounded-tl-none px-4 py-3 text-xs flex items-center gap-2">
                    <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="h-2 w-2 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions & Quick Prompts */}
            {messages.length === 1 && !isLoading && (
              <div className="px-4 py-2 bg-white/5 border-t border-white/5 flex flex-wrap gap-1.5 justify-start">
                {suggestions.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(sug)}
                    className="text-[10px] bg-slate-900 border border-white/5 hover:border-indigo-500/30 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg transition-all text-left cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="p-4 border-t border-white/10 bg-slate-950/30 flex items-center gap-2"
              id="chat-input-form"
            >
              <input
                type="text"
                placeholder="Ask your coach anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                id="chat-text-input"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center"
                id="chat-send-submit"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
