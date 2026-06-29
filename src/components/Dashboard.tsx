/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Plus, Calendar, Hourglass, Activity, CheckSquare, 
  Trash2, BrainCircuit, Mic, MicOff, ListChecks, 
  Sparkles, AlertCircle, TrendingUp, Check, Play,
  RefreshCw, Clock, Moon, Sun, Coffee, Eye, ChevronRight
} from "lucide-react";
import { Task, Subtask, DailyPlanner, ScheduleItem } from "../types";
import NotificationCenter from "./NotificationCenter";

interface DashboardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, "id" | "completed" | "subtasks" | "analysis" | "createdAt">) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAIAnalyzeAll: () => Promise<void>;
  onAIBreakdownTask: (taskId: string) => Promise<void>;
  onGenerateSchedule: (availableHours: number, energy: 'high' | 'medium' | 'low') => Promise<void>;
  schedule: DailyPlanner | null;
  coachSummary: string;
  isAnalyzing: boolean;
  isScheduling: boolean;
  isBreakingDown: Record<string, boolean>;
}

export default function Dashboard({
  tasks,
  onAddTask,
  onDeleteTask,
  onToggleTask,
  onToggleSubtask,
  onAIAnalyzeAll,
  onAIBreakdownTask,
  onGenerateSchedule,
  schedule,
  coachSummary,
  isAnalyzing,
  isScheduling,
  isBreakingDown
}: DashboardProps) {
  // Task input state
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [duration, setDuration] = useState<number>(2);
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>("medium");
  const [category, setCategory] = useState("Work");
  const [energyLevel, setEnergyLevel] = useState<'high' | 'medium' | 'low'>("medium");

  // Filters
  const [filter, setFilter] = useState<'all' | 'high-risk' | 'active' | 'completed'>("all");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Schedule config state
  const [availableHours, setAvailableHours] = useState<number>(6);
  const [scheduleEnergy, setScheduleEnergy] = useState<'high' | 'medium' | 'low'>("medium");

  // Voice recognition state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setTitle(transcript);
        setIsListening(false);
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Try Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    onAddTask({
      title,
      deadline,
      duration: Number(duration),
      priority,
      category,
      energyLevel
    });

    // Reset fields
    setTitle("");
    setDeadline("");
    setDuration(2);
    setPriority("medium");
    setEnergyLevel("medium");
  };

  // Filter logic
  const filteredTasks = tasks.filter(task => {
    const matchesCategory = selectedCategory === "All" || task.category === selectedCategory;
    if (!matchesCategory) return false;

    if (filter === "completed") return task.completed;
    if (filter === "active") return !task.completed;
    if (filter === "high-risk") {
      return !task.completed && task.analysis?.riskLevel === "high";
    }
    return true;
  });

  const categories = ["All", ...Array.from(new Set(tasks.map(t => t.category)))];

  return (
    <section id="dashboard" className="py-16 relative px-4 md:px-8 max-w-7xl mx-auto">
      {/* Background radial accent */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Control Panel: Task Entry & Analytics Config */}
        <div className="w-full lg:w-[380px] space-y-6 flex-shrink-0">
          
          {/* Quick Task Command Station */}
          <div className="bg-black/40 backdrop-blur-xl p-6 rounded-2xl border border-white/5 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-tr from-indigo-500/10 to-cyan-500/10 rounded-bl-full pointer-events-none"></div>
            
            <h2 className="text-xl font-display font-semibold text-white flex items-center gap-2 mb-4">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
              <span>Register Panic Task</span>
            </h2>

            <form onSubmit={handleAddTaskSubmit} className="space-y-4" id="task-entry-form">
              {/* Title with Voice Support */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">Task Title</label>
                <div className="relative flex items-center bg-white/5 border border-white/5 rounded-xl focus-within:border-indigo-500 transition-colors">
                  <input 
                    type="text" 
                    placeholder="e.g. Finish UX Mockup, Study Chemistry" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full bg-transparent px-3.5 py-3 text-sm text-white focus:outline-none placeholder-slate-500"
                    id="task-title-input"
                  />
                  <button 
                    type="button"
                    onClick={toggleListening}
                    className={`p-2.5 mr-1 rounded-lg transition-all ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'text-slate-400 hover:text-white hover:bg-white/5'} cursor-pointer`}
                    title="Voice input"
                    id="task-voice-btn"
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Deadline & Duration */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">Deadline</label>
                  <input 
                    type="datetime-local" 
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                    id="task-deadline-input"
                  />
                  <div className="flex gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        // If it's already past 6 PM, set to tomorrow 6 PM
                        if (now.getHours() >= 18) {
                          now.setDate(now.getDate() + 1);
                        }
                        now.setHours(18, 0, 0, 0);
                        const offset = now.getTimezoneOffset();
                        const localNow = new Date(now.getTime() - offset * 60 * 1000);
                        setDeadline(localNow.toISOString().slice(0, 16));
                      }}
                      className="text-[10px] bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded border border-indigo-500/10 cursor-pointer font-mono"
                    >
                      Today 6PM
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const tomorrow = new Date();
                        tomorrow.setDate(tomorrow.getDate() + 1);
                        tomorrow.setHours(12, 0, 0, 0);
                        const offset = tomorrow.getTimezoneOffset();
                        const localTomorrow = new Date(tomorrow.getTime() - offset * 60 * 1000);
                        setDeadline(localTomorrow.toISOString().slice(0, 16));
                      }}
                      className="text-[10px] bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded border border-indigo-500/10 cursor-pointer font-mono"
                    >
                      Tom. 12PM
                    </button>
                  </div>
                  <span className="block text-[9px] text-slate-500 font-mono mt-1 leading-tight">
                    *Tip: Time filling is required (e.g. 12:00 PM)
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">Est. Hours</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      min="0.5" 
                      step="0.5" 
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                      id="task-duration-input"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-mono">HRS</span>
                  </div>
                </div>
              </div>

              {/* Priority & Energy Level */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">Priority</label>
                  <select 
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    id="task-priority-select"
                  >
                    <option value="high" className="bg-slate-900 text-red-400">High</option>
                    <option value="medium" className="bg-slate-900 text-yellow-400">Medium</option>
                    <option value="low" className="bg-slate-900 text-green-400">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">Category</label>
                  <input 
                    type="text" 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Work, College"
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                    id="task-category-input"
                  />
                </div>
              </div>

              {/* Energy Required Selection */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">Energy Level Required</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["low", "medium", "high"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEnergyLevel(lvl)}
                      className={`py-2 rounded-lg text-xs font-mono capitalize border transition-all cursor-pointer ${
                        energyLevel === lvl 
                          ? "bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-900/10" 
                          : "bg-white/5 border-white/5 text-slate-400 hover:border-white/15"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  id="task-submit-btn"
                >
                  <Plus className="w-4 h-4" />
                  <span>Secure Target</span>
                </button>
              </div>
            </form>
          </div>

          {/* AI Companion Summary Notes */}
          <div className="bg-black/40 backdrop-blur-xl p-5 rounded-2xl border border-white/5 text-slate-300 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-indigo-300">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Companion Insights</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed italic">
              "{coachSummary}"
            </p>
            {tasks.length > 0 && (
              <button
                onClick={onAIAnalyzeAll}
                disabled={isAnalyzing}
                className="w-full py-2 bg-white/5 border border-white/5 hover:bg-white/10 disabled:opacity-50 text-xs text-white rounded-xl font-mono flex items-center justify-center gap-2 transition-colors cursor-pointer"
                id="re-analyze-btn"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? "animate-spin" : ""}`} />
                <span>{isAnalyzing ? "Analyzing Registry..." : "Re-Analyze All Tasks"}</span>
              </button>
            )}
          </div>

          {/* Proactive 1H Deadline Guard Notification Center */}
          <NotificationCenter tasks={tasks} />
        </div>

        {/* Right Task List & Smart Daily Timeline */}
        <div className="flex-1 w-full space-y-8">
          
          {/* Main Task List Header & Filters */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h3 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
                <ListChecks className="w-6 h-6 text-indigo-400" />
                <span>Crisis Shield Registry</span>
                <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono font-bold px-2 py-0.5 rounded-full">
                  {tasks.length} Total
                </span>
              </h3>

              {/* Filtering Action */}
              <div className="flex bg-white/5 border border-white/5 rounded-xl p-1 text-xs font-medium">
                {(["all", "high-risk", "active", "completed"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                      filter === f ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/10" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {f === "high-risk" ? "⚠️ High Risk" : f}
                  </button>
                ))}
              </div>
            </div>

            {/* Category selection */}
            {categories.length > 2 && (
              <div className="flex flex-wrap gap-2 text-xs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                      selectedCategory === cat 
                        ? "bg-slate-100/10 border border-indigo-500/30 text-indigo-300" 
                        : "bg-white/5 border border-transparent text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Tasks Grid */}
          {filteredTasks.length === 0 ? (
            <div className="bg-black/40 backdrop-blur-xl p-10 text-center rounded-2xl border border-dashed border-white/5">
              <Activity className="w-12 h-12 text-slate-500 mx-auto mb-4 animate-pulse" />
              <p className="text-slate-300 font-medium">No tasks match this filter registry.</p>
              <p className="text-xs text-slate-500 mt-1">Add a new task or try clearing some filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredTasks.map((task) => {
                const hasAnalysis = task.analysis !== null;
                const riskColor = 
                  task.analysis?.riskLevel === "high" ? "text-red-400 border-red-500/30 bg-red-500/5" :
                  task.analysis?.riskLevel === "medium" ? "text-yellow-400 border-yellow-500/30 bg-yellow-500/5" :
                  "text-green-400 border-green-500/30 bg-green-500/5";

                return (
                  <div 
                    key={task.id}
                    className={`bg-black/40 backdrop-blur-xl p-5 rounded-2xl border transition-all ${
                      task.completed 
                        ? "opacity-60 border-white/5 bg-slate-900/10" 
                        : task.analysis?.riskLevel === "high"
                          ? "border-red-500/30 hover:border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.05)] active-task-marker"
                          : "border-white/10 hover:border-indigo-500/30 shadow-lg"
                    }`}
                  >
                    {/* Upper Header Block */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className={`w-5 h-5 rounded border flex items-center justify-center transition-all flex-shrink-0 mt-0.5 cursor-pointer ${
                            task.completed ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-white/20 hover:border-indigo-500 bg-white/5'
                          }`}
                          id={`toggle-task-${task.id}`}
                        >
                          {task.completed && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <h4 className={`font-sans font-semibold text-base text-white ${task.completed ? 'line-through text-slate-500' : ''}`}>
                            {task.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400 mt-2 font-mono">
                            <span className="bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                              {task.category}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-500" />
                              <span>{new Date(task.deadline).toLocaleString()}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-500" />
                              <span>{task.duration}h duration</span>
                            </span>
                            <span className="capitalize">
                              ⚡ {task.energyLevel} energy
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Trash action */}
                      <button 
                        onClick={() => onDeleteTask(task.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-white/5 cursor-pointer"
                        title="Delete task"
                        id={`delete-task-${task.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* AI Analysis metrics sub-panel */}
                    {hasAnalysis && (
                      <div className="mt-5 pt-5 border-t border-white/5 grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                        <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5">
                          <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Priority Score</span>
                          <span className="text-sm font-semibold font-mono text-indigo-400">{task.analysis?.priorityScore}/100</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5">
                          <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Urgency Score</span>
                          <span className="text-sm font-semibold font-mono text-cyan-400">{task.analysis?.urgencyScore}/100</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5">
                          <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Risk Level</span>
                          <span className={`text-xs font-semibold font-mono capitalize px-2 py-0.5 rounded-full inline-block mt-0.5 border ${riskColor}`}>
                            {task.analysis?.riskLevel}
                          </span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5">
                          <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Risk Score</span>
                          <span className="text-sm font-semibold font-mono text-red-400">{task.analysis?.riskScore}/100</span>
                        </div>
                        <div className="bg-white/5 p-2 rounded-xl text-center border border-white/5 col-span-2 sm:col-span-1">
                          <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Comp. Prob.</span>
                          <span className="text-sm font-semibold font-mono text-green-400">{task.analysis?.completionProbability}%</span>
                        </div>
                      </div>
                    )}

                    {/* Reasoning & Actions block */}
                    {hasAnalysis && (
                      <div className="mt-4 p-3.5 bg-white/5 rounded-xl text-xs space-y-2 border border-white/5">
                        <div className="flex items-start gap-1.5 leading-relaxed text-slate-300">
                          <span className="text-indigo-400 font-semibold font-mono">Why:</span>
                          <p>{task.analysis?.reasoning}</p>
                        </div>
                        <div className="flex items-start gap-1.5 leading-relaxed text-slate-200 bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-lg">
                          <span className="text-cyan-400 font-semibold font-mono">Action Plan:</span>
                          <p>{task.analysis?.suggestedAction}</p>
                        </div>
                      </div>
                    )}

                    {/* Subtasks / Breakdowns checklist */}
                    <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-300 font-sans flex items-center gap-1">
                          <ListChecks className="w-4 h-4 text-indigo-400" />
                          <span>Action Steps ({task.subtasks.filter(s => s.completed).length}/{task.subtasks.length})</span>
                        </span>
                        <button
                          onClick={() => onAIBreakdownTask(task.id)}
                          disabled={isBreakingDown[task.id]}
                          className="text-[10px] bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 px-2 py-1 rounded-lg font-mono flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                          id={`breakdown-btn-${task.id}`}
                        >
                          <Sparkles className="w-3 h-3 text-cyan-400" />
                          <span>{isBreakingDown[task.id] ? "Deconstructing..." : task.subtasks.length > 0 ? "Re-breakdown" : "✨ AI Breakdown"}</span>
                        </button>
                      </div>

                      {task.subtasks.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-900/30 p-3 rounded-xl border border-white/5">
                          {task.subtasks.map((sub) => (
                            <div 
                              key={sub.id} 
                              className="flex items-center gap-2 px-2 py-1.5 hover:bg-white/5 rounded-lg transition-colors"
                            >
                              <button
                                onClick={() => onToggleSubtask(task.id, sub.id)}
                                className={`w-4 h-4 rounded border flex items-center justify-center transition-all flex-shrink-0 cursor-pointer ${
                                  sub.completed ? 'bg-indigo-600/80 border-indigo-500 text-white' : 'border-white/20 hover:border-indigo-500 bg-white/5'
                                }`}
                                id={`toggle-sub-${task.id}-${sub.id}`}
                              >
                                {sub.completed && <Check className="w-2.5 h-2.5" />}
                              </button>
                              <span className={`truncate ${sub.completed ? 'line-through text-slate-500' : 'text-slate-300'}`} title={sub.title}>
                                {sub.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* AI Hourly Timeline Planner Block */}
          <div className="bg-black/40 backdrop-blur-xl p-6 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden" id="timeline-planner-widget">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-tr from-cyan-500/5 to-indigo-500/5 rounded-bl-full pointer-events-none"></div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-display font-semibold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-400" />
                  <span>Smart Daily Planner</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">Generate a strict hour-by-hour timeline based on available time and energy levels.</p>
              </div>

              {/* Slider & Actions */}
              <div className="flex flex-wrap items-center gap-4 bg-white/5 border border-white/5 p-3 rounded-xl text-xs">
                {/* Hours Slider */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono">Available Focus:</span>
                  <input 
                    type="range" 
                    min="2" 
                    max="16" 
                    value={availableHours}
                    onChange={(e) => setAvailableHours(Number(e.target.value))}
                    className="w-24 accent-indigo-500 cursor-pointer"
                  />
                  <span className="font-semibold text-white font-mono">{availableHours}h</span>
                </div>

                {/* Energy Selection */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono">My Energy:</span>
                  <select
                    value={scheduleEnergy}
                    onChange={(e) => setScheduleEnergy(e.target.value as any)}
                    className="bg-slate-900 text-white rounded border border-white/5 px-2 py-1 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="high">🔥 High</option>
                    <option value="medium">⚡ Medium</option>
                    <option value="low">💤 Low</option>
                  </select>
                </div>

                <button
                  onClick={() => onGenerateSchedule(availableHours, scheduleEnergy)}
                  disabled={isScheduling || tasks.filter(t => !t.completed).length === 0}
                  className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 transition-colors rounded-xl font-bold font-sans flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  id="generate-schedule-btn"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isScheduling ? "animate-spin" : ""}`} />
                  <span>{isScheduling ? "Drafting..." : "Draft Timeline"}</span>
                </button>
              </div>
            </div>

            {/* Display Generated Schedule */}
            {!schedule ? (
              <div className="text-center p-8 bg-white/5 rounded-xl border border-dashed border-white/5">
                <Clock className="w-10 h-10 text-slate-500 mx-auto mb-2 animate-pulse" />
                <p className="text-sm text-slate-300">No schedule generated for today yet.</p>
                <p className="text-xs text-slate-500 mt-0.5">Define some active tasks and hit "Draft Timeline" above.</p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* 4 Periods Timeline Display */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { title: "Morning Block", key: "morning" as const, icon: <Sun className="w-4 h-4 text-amber-400" /> },
                    { title: "Afternoon Block", key: "afternoon" as const, icon: <Coffee className="w-4 h-4 text-orange-400" /> },
                    { title: "Evening Block", key: "evening" as const, icon: <Moon className="w-4 h-4 text-purple-400" /> },
                    { title: "Night Arena", key: "night" as const, icon: <Sparkles className="w-4 h-4 text-cyan-400" /> }
                  ].map((period) => {
                    const items = schedule[period.key] || [];

                    return (
                      <div key={period.key} className="bg-white/5 border border-white/5 p-4 rounded-xl space-y-3">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-white pb-2 border-b border-white/5">
                          {period.icon}
                          <span className="font-display">{period.title}</span>
                          <span className="text-[10px] font-mono text-slate-500 ml-auto">{items.length} slots</span>
                        </div>

                        {items.length === 0 ? (
                          <p className="text-[10px] text-slate-500 italic py-2 text-center">Unallocated focus block</p>
                        ) : (
                          <div className="space-y-2">
                            {items.map((item, idx) => (
                              <div key={idx} className="bg-white/5 p-2.5 rounded-lg text-xs border border-white/5 relative overflow-hidden group">
                                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 to-cyan-500"></div>
                                <span className="block font-semibold text-white truncate">{item.taskTitle}</span>
                                <p className="text-slate-400 text-[10px] leading-relaxed mt-1">{item.activity}</p>
                                <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mt-2">
                                  <span className="text-cyan-400">{item.timeSlot}</span>
                                  <span>{item.duration}h</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Planner Coach Notes */}
                {schedule.coachNotes && (
                  <div className="bg-indigo-950/15 border border-indigo-500/20 p-4 rounded-xl text-xs text-indigo-300 leading-relaxed font-sans">
                    <span className="font-semibold block mb-1">💡 Coaching Recommendation:</span>
                    {schedule.coachNotes}
                  </div>
                )}

              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
