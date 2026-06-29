/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Plus, Flame, CheckCircle, Calendar, Trash2, Trophy, Star } from "lucide-react";
import { Habit } from "../types";

interface HabitsProps {
  habits: Habit[];
  onAddHabit: (title: string, frequency: "daily" | "weekly") => void;
  onToggleHabitDate: (id: string, dateStr: string) => void;
  onDeleteHabit: (id: string) => void;
}

export default function Habits({ habits, onAddHabit, onToggleHabitDate, onDeleteHabit }: HabitsProps) {
  const [newTitle, setNewTitle] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");

  const todayStr = new Date().toISOString().split("T")[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddHabit(newTitle.trim(), frequency);
    setNewTitle("");
  };

  // Quick helper to see if a habit is completed today
  const isCompletedToday = (habit: Habit) => {
    return habit.completedDates.includes(todayStr);
  };

  return (
    <section id="habits" className="py-12 px-4 md:px-8 max-w-5xl mx-auto space-y-8 relative">
      <div className="absolute top-1/2 left-0 w-[200px] h-[200px] bg-cyan-600/5 rounded-full blur-[70px] pointer-events-none"></div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h2 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
            Atomic Habit Anchors
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Build consistency to automatically reduce last-minute stress thresholds.
          </p>
        </div>

        {/* Total stats */}
        <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-lg text-xs font-mono text-indigo-300 font-medium">
          <Trophy className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span>STREAK MULTIPLIER ACTIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Habit Addition Command Panel */}
        <div className="bg-black/40 backdrop-blur-xl p-5 rounded-2xl border border-white/5 shadow-xl space-y-4">
          <h3 className="text-sm font-semibold text-white font-display flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-400" />
            <span>Anchor New Habit</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4" id="habit-form">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Habit Title</label>
              <input
                type="text"
                placeholder="e.g. Code 1 hour, Hydrate, Stand up"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                id="habit-title-input"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Frequency</label>
              <div className="grid grid-cols-2 gap-2">
                {(["daily", "weekly"] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`py-2 rounded-lg text-xs font-mono capitalize border transition-all cursor-pointer ${
                      frequency === freq 
                        ? "bg-indigo-600/25 border-indigo-500 text-indigo-300" 
                        : "bg-white/5 border-white/5 text-slate-400 hover:border-white/15"
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              id="habit-submit-btn"
            >
              <span>Activate Anchor</span>
            </button>
          </form>

          {/* Quick encouragement banner */}
          <div className="bg-cyan-950/15 border border-cyan-500/15 p-3.5 rounded-xl text-[10px] text-cyan-300 leading-relaxed font-mono flex gap-2">
            <Star className="w-4 h-4 text-cyan-400 flex-shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
            <p>Users who keep a daily habit streak are 87% less likely to fall into high-stress deadline warning zones.</p>
          </div>
        </div>

        {/* Habit List Display */}
        <div className="md:col-span-2 space-y-4">
          {habits.length === 0 ? (
            <div className="bg-black/40 backdrop-blur-xl p-8 text-center rounded-2xl border border-dashed border-white/5">
              <Calendar className="w-10 h-10 text-slate-500 mx-auto mb-2 animate-pulse" />
              <p className="text-sm text-slate-300">No habit anchors defined.</p>
              <p className="text-xs text-slate-500">Define some positive habits in the left panel to begin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {habits.map((habit) => {
                const checked = isCompletedToday(habit);
                return (
                  <div 
                    key={habit.id}
                    className="bg-black/40 backdrop-blur-xl p-4 rounded-xl border border-white/5 flex items-center justify-between gap-4 hover:border-white/15 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      {/* Check habit */}
                      <button
                        onClick={() => onToggleHabitDate(habit.id, todayStr)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                          checked 
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" 
                            : "bg-white/5 border-white/10 hover:border-indigo-500 text-slate-500 hover:text-indigo-400"
                        }`}
                        id={`toggle-habit-${habit.id}`}
                        title="Mark completed today"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>

                      <div>
                        <h4 className={`text-sm font-semibold font-sans ${checked ? "text-slate-400 line-through" : "text-white"}`}>
                          {habit.title}
                        </h4>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400 mt-1">
                          <span className="uppercase">{habit.frequency}</span>
                          <span className="flex items-center gap-0.5 text-amber-400 font-semibold">
                            <Flame className="w-3.5 h-3.5 fill-amber-400" />
                            {habit.streak} day streak
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Trash */}
                    <button
                      onClick={() => onDeleteHabit(habit.id)}
                      className="text-slate-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-white/5 cursor-pointer"
                      id={`delete-habit-${habit.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
