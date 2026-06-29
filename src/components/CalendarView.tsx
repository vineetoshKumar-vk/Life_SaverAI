import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  AlertCircle,
  CheckCircle2,
  Sliders,
  CalendarDays
} from "lucide-react";
import { Task } from "../types";

interface CalendarViewProps {
  tasks: Task[];
  onAddTask: (newTask: Omit<Task, "id" | "completed" | "subtasks" | "analysis" | "createdAt">) => void;
  onToggleTask: (id: string) => void;
}

export default function CalendarView({ tasks, onAddTask, onToggleTask }: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickPriority, setQuickPriority] = useState<"high" | "medium" | "low">("medium");
  const [quickCategory, setQuickCategory] = useState("Personal");

  // Format Helper: Get Local YYYY-MM-DD format
  const getLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Helper to parse a task's deadline into YYYY-MM-DD
  const getTaskDateString = (deadlineStr: string) => {
    try {
      const d = new Date(deadlineStr);
      if (isNaN(d.getTime())) return null;
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch {
      return null;
    }
  };

  // Get tasks due on a specific date
  const getTasksForDate = (date: Date) => {
    const dateStr = getLocalDateString(date);
    return tasks.filter(t => getTaskDateString(t.deadline) === dateStr);
  };

  // Monthly Calendar Calculations
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    // Days in current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    // First day of current month (0 is Sunday, 1 is Monday, etc.)
    const firstDayIndex = new Date(year, month, 1).getDay();

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Pad previous month days
    const prevMonthYear = month === 0 ? year - 1 : year;
    const prevMonth = month === 0 ? 11 : month - 1;
    const totalDaysPrevMonth = new Date(prevMonthYear, prevMonth + 1, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        date: new Date(prevMonthYear, prevMonth, totalDaysPrevMonth - i),
        isCurrentMonth: false
      });
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }

    // Pad next month days to make a full grid of 42 (6 weeks) or 35 (5 weeks)
    const totalCells = days.length > 35 ? 42 : 35;
    const nextMonthYear = month === 11 ? year + 1 : year;
    const nextMonth = month === 11 ? 0 : month + 1;
    let nextDayCount = 1;
    while (days.length < totalCells) {
      days.push({
        date: new Date(nextMonthYear, nextMonth, nextDayCount++),
        isCurrentMonth: false
      });
    }

    return days;
  };

  // Weekly Calendar Calculations
  const getDaysInWeek = (date: Date) => {
    const currentDay = date.getDay(); // 0 is Sunday, 1 is Monday, etc.
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - currentDay); // Go back to Sunday

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  };

  // Navigate handlers
  const handlePrev = () => {
    if (viewMode === "month") {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    } else {
      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() - 7);
      setCurrentDate(nextDate);
    }
  };

  const handleNext = () => {
    if (viewMode === "month") {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else {
      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() + 7);
      setCurrentDate(nextDate);
    }
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const daysList = viewMode === "month" ? getDaysInMonth(currentDate) : getDaysInWeek(currentDate).map(d => ({ date: d, isCurrentMonth: true }));

  const selectedDateTasks = getTasksForDate(selectedDate);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    // Build the deadline ISO string at 12:00 PM local on the selected date
    const deadlineDate = new Date(selectedDate);
    deadlineDate.setHours(12, 0, 0, 0);

    onAddTask({
      title: quickTitle,
      deadline: deadlineDate.toISOString().slice(0, 16),
      duration: 1.5,
      priority: quickPriority,
      category: quickCategory,
      energyLevel: "medium"
    });

    setQuickTitle("");
    setShowQuickAdd(false);
  };

  return (
    <section id="calendar" className="py-12 px-4 md:px-8 max-w-7xl mx-auto space-y-8 relative">
      <div className="absolute top-1/2 left-1/4 w-[350px] h-[350px] bg-cyan-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Header and Mode Selectors */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
              <CalendarDays className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-display font-semibold text-white">Chronological Registry</h2>
          </div>
          <p className="text-xs text-slate-400">Map out your panic thresholds and commitments linearly.</p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center flex-wrap gap-3 w-full md:w-auto">
          {/* Month/Week Switcher */}
          <div className="flex items-center bg-white/5 border border-white/5 p-0.5 rounded-xl">
            <button
              onClick={() => { setViewMode("month"); }}
              className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg transition-all cursor-pointer ${
                viewMode === "month" 
                  ? "bg-indigo-600 text-white" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Month View
            </button>
            <button
              onClick={() => { setViewMode("week"); }}
              className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg transition-all cursor-pointer ${
                viewMode === "week" 
                  ? "bg-indigo-600 text-white" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Week View
            </button>
          </div>

          {/* Nav buttons */}
          <div className="flex items-center gap-1 bg-white/5 border border-white/5 p-1 rounded-xl">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2.5 py-1 text-[10px] font-mono text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/20 transition-all cursor-pointer"
            >
              TODAY
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Calendar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Calendar Grid Display */}
        <div className="lg:col-span-3 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/5 shadow-2xl p-4 sm:p-6 space-y-4">
          
          {/* Month Indicator */}
          <div className="flex justify-between items-center px-2">
            <h3 className="text-lg font-display font-semibold text-white">
              {viewMode === "month" 
                ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
                : `Week of ${monthNames[currentDate.getMonth()]} ${currentDate.getDate()}, ${currentDate.getFullYear()}`
              }
            </h3>
            <span className="text-[10px] font-mono uppercase bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full">
              System Live
            </span>
          </div>

          {/* Grid Container */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {/* Weekday headers */}
            {weekdayNames.map((day, idx) => (
              <div 
                key={idx} 
                className="text-center text-[10px] sm:text-xs font-mono font-bold text-slate-400 py-1.5 uppercase"
              >
                {day}
              </div>
            ))}

            {/* Day Cells */}
            {daysList.map(({ date, isCurrentMonth }, idx) => {
              const isToday = getLocalDateString(date) === getLocalDateString(new Date());
              const isSelected = getLocalDateString(date) === getLocalDateString(selectedDate);
              const dayTasks = getTasksForDate(date);
              
              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDate(date)}
                  className={`min-h-[70px] sm:min-h-[100px] p-1.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer group select-none relative ${
                    isSelected 
                      ? "bg-indigo-600/10 border-indigo-500 shadow-lg shadow-indigo-500/5" 
                      : isToday 
                        ? "bg-white/5 border-cyan-500/50" 
                        : isCurrentMonth 
                          ? "bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10" 
                          : "bg-transparent border-transparent opacity-30 hover:opacity-50"
                  }`}
                >
                  {/* Top Day Number Row */}
                  <div className="flex justify-between items-start">
                    <span className={`text-[10px] sm:text-xs font-mono font-bold ${
                      isToday 
                        ? "text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded-md" 
                        : isSelected 
                          ? "text-indigo-300" 
                          : "text-slate-400 group-hover:text-white"
                    }`}>
                      {date.getDate()}
                    </span>
                    
                    {dayTasks.length > 0 && (
                      <span className="text-[9px] font-mono px-1 bg-white/10 rounded text-slate-300 sm:hidden">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {/* Tasks Preview List (hidden on smaller screens) */}
                  <div className="hidden sm:flex flex-col gap-1 overflow-hidden mt-1.5 max-h-[50px] scrollbar-none">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className={`text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 font-sans truncate font-medium ${
                          task.completed 
                            ? "bg-emerald-500/10 text-emerald-400 line-through" 
                            : task.priority === "high"
                              ? "bg-red-500/10 text-red-400 border-l border-red-500"
                              : task.priority === "medium"
                                ? "bg-amber-500/10 text-amber-400 border-l border-amber-500"
                                : "bg-indigo-500/10 text-indigo-400 border-l border-indigo-500"
                        }`}
                      >
                        <div className={`w-1 h-1 rounded-full ${
                          task.completed ? "bg-emerald-400" : task.priority === "high" ? "bg-red-400" : task.priority === "medium" ? "bg-amber-400" : "bg-indigo-400"
                        }`} />
                        <span className="truncate">{task.title}</span>
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <span className="text-[8px] font-mono text-slate-500 italic pl-1.5">
                        +{dayTasks.length - 2} more
                      </span>
                    )}
                  </div>

                  {/* Micro indicator on bottom row for mobile */}
                  <div className="sm:hidden flex justify-center gap-0.5 mt-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <div 
                        key={task.id}
                        className={`w-1 h-1 rounded-full ${
                          task.completed 
                            ? "bg-emerald-500" 
                            : task.priority === "high" 
                              ? "bg-red-500" 
                              : task.priority === "medium" 
                                ? "bg-amber-500" 
                                : "bg-indigo-500"
                        }`} 
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda Side-Panel */}
        <div className="space-y-4">
          <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/5 shadow-xl p-5 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-bold">
                Agenda Detail
              </span>
              <h3 className="text-base font-display font-semibold text-white mt-1">
                {selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </h3>
            </div>

            {/* Quick Task Addition for Selected Day */}
            <AnimatePresence mode="wait">
              {showQuickAdd ? (
                <motion.form 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={handleQuickAddSubmit}
                  className="bg-white/5 p-3 rounded-xl border border-white/5 space-y-2.5"
                >
                  <input
                    type="text"
                    placeholder="Task name..."
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    autoFocus
                    required
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={quickPriority}
                      onChange={(e: any) => setQuickPriority(e.target.value)}
                      className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none"
                    >
                      <option value="high">🔥 High</option>
                      <option value="medium">⚡ Medium</option>
                      <option value="low">❄️ Low</option>
                    </select>

                    <select
                      value={quickCategory}
                      onChange={(e) => setQuickCategory(e.target.value)}
                      className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Career">Career</option>
                      <option value="College">College</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>

                  <div className="flex gap-2 justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setShowQuickAdd(false)}
                      className="px-2 py-1 bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] rounded font-mono cursor-pointer"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] rounded font-mono font-bold cursor-pointer"
                    >
                      SAVE
                    </button>
                  </div>
                </motion.form>
              ) : (
                <button
                  onClick={() => setShowQuickAdd(true)}
                  className="w-full py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/10 hover:border-white/20 text-slate-300 font-mono text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert Task Anchor</span>
                </button>
              )}
            </AnimatePresence>

            {/* Tasks list */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {selectedDateTasks.length === 0 ? (
                <div className="text-center py-8 bg-white/[0.01] border border-dashed border-white/5 rounded-xl">
                  <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-pulse" />
                  <p className="text-xs text-slate-400">Zero panic triggers recorded</p>
                  <p className="text-[10px] text-slate-500">Perfect safety margin active.</p>
                </div>
              ) : (
                selectedDateTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-3 rounded-xl border flex items-start justify-between gap-2.5 transition-all ${
                      task.completed 
                        ? "bg-emerald-500/5 border-emerald-500/20 opacity-60" 
                        : "bg-white/5 border-white/5 hover:border-white/10"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 overflow-hidden">
                      <button
                        onClick={() => onToggleTask(task.id)}
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border transition-all flex-shrink-0 cursor-pointer ${
                          task.completed 
                            ? "bg-emerald-500 border-emerald-400 text-slate-950" 
                            : "border-white/30 hover:border-indigo-500 text-transparent"
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3 stroke-[3]" />
                      </button>

                      <div className="overflow-hidden">
                        <span className={`text-xs font-semibold block leading-tight ${
                          task.completed ? "text-slate-400 line-through" : "text-white"
                        }`}>
                          {task.title}
                        </span>
                        
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${
                            task.priority === "high"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : task.priority === "medium"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                          }`}>
                            {task.priority}
                          </span>
                          
                          <span className="text-[8px] font-mono text-slate-500">
                            {task.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
