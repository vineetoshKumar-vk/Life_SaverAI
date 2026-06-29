/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Dashboard from "./components/Dashboard";
import CalendarView from "./components/CalendarView";
import Analytics from "./components/Analytics";
import FocusTimer from "./components/FocusTimer";
import Habits from "./components/Habits";
import Features from "./components/Features";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import ChatWidget from "./components/ChatWidget";
import AuthModal from "./components/AuthModal";
import { Task, Habit, DailyPlanner, Subtask, TaskAnalysis } from "./types";
import { useAuth } from "./context/AuthContext";
import { db } from "./lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

// Seed data for beautiful initial layout on hackathon load
const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Prep for Final Google Cloud Interview",
    deadline: new Date(Date.now() + 1.2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // ~1.2 days away
    duration: 3,
    priority: "high",
    category: "Career",
    energyLevel: "high",
    completed: false,
    subtasks: [
      { id: "sub-1-1", title: "Review system architecture diagrams", completed: true },
      { id: "sub-1-2", title: "Practice 3 behavioral questions", completed: false },
      { id: "sub-1-3", title: "Revise cloud load-balancing rules", completed: false }
    ],
    analysis: {
      priorityScore: 95,
      urgencyScore: 88,
      difficultyScore: 75,
      riskScore: 85,
      riskLevel: "high",
      completionProbability: 78,
      reasoning: "High-value career target with moderate preparation done. The short timeframe requires immediate active focus.",
      suggestedAction: "Revise system designs block for 45 minutes right now."
    },
    createdAt: new Date().toISOString()
  },
  {
    id: "task-2",
    title: "Draft College Chemistry Lab Report",
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // ~2 days away
    duration: 4,
    priority: "medium",
    category: "College",
    energyLevel: "medium",
    completed: false,
    subtasks: [],
    analysis: {
      priorityScore: 68,
      urgencyScore: 62,
      difficultyScore: 85,
      riskScore: 70,
      riskLevel: "medium",
      completionProbability: 60,
      reasoning: "High complexity parameters. Unfinished research might risk a delay. Recommend breaking down into chunks.",
      suggestedAction: "Run an AI task breakdown immediately and extract the introduction outlines."
    },
    createdAt: new Date().toISOString()
  },
  {
    id: "task-3",
    title: "Renew Freelance Server Subscription",
    deadline: new Date(Date.now() + 0.3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // ~7 hours away
    duration: 0.5,
    priority: "high",
    category: "Freelance",
    energyLevel: "low",
    completed: false,
    subtasks: [],
    analysis: {
      priorityScore: 98,
      urgencyScore: 99,
      difficultyScore: 10,
      riskScore: 90,
      riskLevel: "high",
      completionProbability: 95,
      reasoning: "Imminent deadline. Simple payment task. Low difficulty means there is zero reason to delay.",
      suggestedAction: "Open billing console and click pay. Takes 3 minutes."
    },
    createdAt: new Date().toISOString()
  }
];

const INITIAL_HABITS: Habit[] = [
  { id: "habit-1", title: "Daily Coding Sprint", streak: 5, completedDates: [], frequency: "daily" },
  { id: "habit-2", title: "2L Hydration Shield", streak: 8, completedDates: [new Date().toISOString().split("T")[0]], frequency: "daily" },
  { id: "habit-3", title: "Review Calendar Registry", streak: 3, completedDates: [], frequency: "daily" }
];

export default function App() {
  const { user } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("lifesaver_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem("lifesaver_habits");
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [schedule, setSchedule] = useState<DailyPlanner | null>(() => {
    const saved = localStorage.getItem("lifesaver_schedule");
    return saved ? JSON.parse(saved) : null;
  });

  const [coachSummary, setCoachSummary] = useState<string>(
    "Register some deadlines and hit 'Analyze' to trigger tactical recommendations."
  );

  const [activeFocus, setActiveFocus] = useState(false);

  // Loaders
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [isBreakingDown, setIsBreakingDown] = useState<Record<string, boolean>>({});

  // 1. Firebase Sync: Load data from Firestore when user logs in
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) {
        setIsDataLoaded(false);
        return;
      }
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.tasks) setTasks(data.tasks);
          if (data.habits) setHabits(data.habits);
          if (data.schedule) setSchedule(data.schedule);
          if (data.coachSummary) setCoachSummary(data.coachSummary);
        } else {
          // Document doesn't exist, this is a new signup. Write current local state to cloud.
          await setDoc(userDocRef, {
            tasks,
            habits,
            schedule,
            coachSummary,
            updatedAt: new Date().toISOString()
          });
        }
        setIsDataLoaded(true);
      } catch (err) {
        console.error("Error loading user data from Firestore:", err);
        // Fall back to local storage but mark as loaded
        setIsDataLoaded(true);
      }
    };

    loadUserData();
  }, [user]);

  // 2. Firebase Sync: Reset state back to local storage when user logs out
  useEffect(() => {
    if (!user && isDataLoaded) {
      const savedTasks = localStorage.getItem("lifesaver_tasks");
      const savedHabits = localStorage.getItem("lifesaver_habits");
      const savedSchedule = localStorage.getItem("lifesaver_schedule");
      setTasks(savedTasks ? JSON.parse(savedTasks) : INITIAL_TASKS);
      setHabits(savedHabits ? JSON.parse(savedHabits) : INITIAL_HABITS);
      setSchedule(savedSchedule ? JSON.parse(savedSchedule) : null);
      setIsDataLoaded(false);
    }
  }, [user, isDataLoaded]);

  // 3. Firebase Sync: Save state to Firestore when modified
  useEffect(() => {
    if (user && isDataLoaded) {
      const saveUserData = async () => {
        try {
          const userDocRef = doc(db, "users", user.uid);
          await setDoc(userDocRef, {
            tasks,
            habits,
            schedule,
            coachSummary,
            updatedAt: new Date().toISOString()
          });
        } catch (err) {
          console.error("Error saving user data to Firestore:", err);
        }
      };

      const timer = setTimeout(() => {
        saveUserData();
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [tasks, habits, schedule, coachSummary, user, isDataLoaded]);

  // Sync to Guest Local Storage only if not logged in
  useEffect(() => {
    if (!user) {
      localStorage.setItem("lifesaver_tasks", JSON.stringify(tasks));
    }
  }, [tasks, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem("lifesaver_habits", JSON.stringify(habits));
    }
  }, [habits, user]);

  useEffect(() => {
    if (!user) {
      if (schedule) {
        localStorage.setItem("lifesaver_schedule", JSON.stringify(schedule));
      } else {
        localStorage.removeItem("lifesaver_schedule");
      }
    }
  }, [schedule, user]);

  // Sync initial analyses
  useEffect(() => {
    if (tasks.length > 0 && tasks.some(t => !t.analysis)) {
      handleAIAnalyzeAll();
    }
  }, []);

  // Smooth scroll helper
  const handleScrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Add Task Handler
  const handleAddTask = async (newTaskData: Omit<Task, "id" | "completed" | "subtasks" | "analysis" | "createdAt">) => {
    const newTask: Task = {
      ...newTaskData,
      id: "task-" + Math.random().toString(36).substr(2, 9),
      completed: false,
      subtasks: [],
      analysis: null,
      createdAt: new Date().toISOString()
    };

    const updated = [newTask, ...tasks];
    setTasks(updated);

    // Auto trigger re-analysis to get scores for the new registry
    setTimeout(() => {
      handleAIAnalyzeAll(updated);
    }, 200);

    // Scroll smoothly to dashboard
    handleScrollTo("dashboard");
  };

  // Quick action from Hero
  const handleHeroQuickAdd = (taskTitle: string) => {
    handleAddTask({
      title: taskTitle,
      deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // default tomorrow
      duration: 2,
      priority: "medium",
      category: "Personal",
      energyLevel: "medium"
    });
  };

  // Delete Task
  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    // Remove completed items from schedule if matches
    if (schedule) {
      const filteredSchedule = { ...schedule };
      (["morning", "afternoon", "evening", "night"] as const).forEach(period => {
        filteredSchedule[period] = filteredSchedule[period].filter(item => item.taskId !== id);
      });
      setSchedule(filteredSchedule);
    }
  };

  // Toggle Task Completion
  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  // Toggle Subtask
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          subtasks: t.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s)
        };
      }
      return t;
    }));
  };

  // AI API: Analyze Tasks
  const handleAIAnalyzeAll = async (tasksOverride?: Task[]) => {
    const targetTasks = tasksOverride || tasks;
    if (targetTasks.length === 0) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: targetTasks.map(t => ({
            id: t.id,
            title: t.title,
            deadline: t.deadline,
            duration: t.duration,
            priority: t.priority,
            category: t.category,
            energyLevel: t.energyLevel,
            completed: t.completed
          })),
          current_time: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile analysis");
      }

      const data = await response.json();
      const analysesMap: Record<string, TaskAnalysis> = {};
      
      if (data.analyses && Array.isArray(data.analyses)) {
        data.analyses.forEach((analysis: any) => {
          analysesMap[analysis.taskId] = {
            priorityScore: analysis.priorityScore,
            urgencyScore: analysis.urgencyScore,
            difficultyScore: analysis.difficultyScore,
            riskScore: analysis.riskScore,
            riskLevel: analysis.riskLevel,
            completionProbability: analysis.completionProbability,
            reasoning: analysis.reasoning,
            suggestedAction: analysis.suggestedAction
          };
        });
      }

      // Merge back into local state
      setTasks(prev => prev.map(t => {
        if (analysesMap[t.id]) {
          return { ...t, analysis: analysesMap[t.id] };
        }
        return t;
      }));

      if (data.generalCoachMessage) {
        setCoachSummary(data.generalCoachMessage);
      }
    } catch (e) {
      console.error(e);
      setCoachSummary("Unable to synchronize with Gemini API. Reviewing deadlines locally.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // AI API: Breakdown Task into Subtasks
  const handleAIBreakdownTask = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setIsBreakingDown(prev => ({ ...prev, [taskId]: true }));

    try {
      const response = await fetch("/api/breakdown-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskTitle: task.title,
          description: task.category + " task, duration: " + task.duration + " hours",
          duration: task.duration
        })
      });

      if (!response.ok) {
        throw new Error("Failed breakdown");
      }

      const data = await response.json();
      if (data.subtasks && Array.isArray(data.subtasks)) {
        const parsedSubtasks: Subtask[] = data.subtasks.map((s: any, index: number) => ({
          id: `sub-${taskId}-${index}-${Date.now()}`,
          title: s.title,
          completed: false
        }));

        setTasks(prev => prev.map(t => {
          if (t.id === taskId) {
            return { ...t, subtasks: parsedSubtasks };
          }
          return t;
        }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsBreakingDown(prev => ({ ...prev, [taskId]: false }));
    }
  };

  // AI API: Generate Schedule Timeline
  const handleGenerateSchedule = async (hours: number, energy: 'high' | 'medium' | 'low') => {
    const pending = tasks.filter(t => !t.completed);
    if (pending.length === 0) return;

    setIsScheduling(true);
    try {
      const response = await fetch("/api/generate-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: pending,
          current_time: new Date().toISOString(),
          available_hours: hours,
          energy_level: energy
        })
      });

      if (!response.ok) {
        throw new Error("Failed timeline compilation");
      }

      const data = await response.json();
      setSchedule(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsScheduling(false);
    }
  };

  // Habit: Add Habit
  const handleAddHabit = (title: string, freq: "daily" | "weekly") => {
    const newHabit: Habit = {
      id: "habit-" + Math.random().toString(36).substr(2, 9),
      title,
      streak: 0,
      completedDates: [],
      frequency: freq
    };
    setHabits([newHabit, ...habits]);
  };

  // Habit: Toggle Date Complete
  const handleToggleHabitDate = (id: string, dateStr: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        const exists = h.completedDates.includes(dateStr);
        let updatedDates = [];
        let updatedStreak = h.streak;

        if (exists) {
          updatedDates = h.completedDates.filter(d => d !== dateStr);
          updatedStreak = Math.max(0, h.streak - 1);
        } else {
          updatedDates = [...h.completedDates, dateStr];
          updatedStreak = h.streak + 1;
        }

        return {
          ...h,
          completedDates: updatedDates,
          streak: updatedStreak
        };
      }
      return h;
    }));
  };

  // Habit: Delete
  const handleDeleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  // Habit Streak Multiplier Calculation
  const totalStreak = habits.reduce((acc, h) => acc + h.streak, 0);

  return (
    <div className="min-h-screen bg-[#070512] text-slate-100 font-sans relative pb-10 selection:bg-purple-500/30 selection:text-white">
      {/* Absolute Ambient Background Vectors */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-indigo-950/20 via-purple-950/10 to-transparent pointer-events-none"></div>

      {/* Glass Navigation Bar */}
      <Navbar 
        streakCount={totalStreak || 5} 
        activeFocus={activeFocus}
        onScrollTo={handleScrollTo}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Hero Section */}
      <Hero 
        onQuickAdd={handleHeroQuickAdd}
        onScrollTo={handleScrollTo}
      />

      {/* Features Overview */}
      <Features />

      {/* Main Interactive AI Workspace */}
      <div className="border-t border-white/5 bg-slate-950/20">
        <Dashboard 
          tasks={tasks}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
          onToggleTask={handleToggleTask}
          onToggleSubtask={handleToggleSubtask}
          onAIAnalyzeAll={() => handleAIAnalyzeAll()}
          onAIBreakdownTask={handleAIBreakdownTask}
          onGenerateSchedule={handleGenerateSchedule}
          schedule={schedule}
          coachSummary={coachSummary}
          isAnalyzing={isAnalyzing}
          isScheduling={isScheduling}
          isBreakingDown={isBreakingDown}
        />
      </div>

      {/* Chronological Registry (Calendar) */}
      <div className="border-t border-white/5 bg-[#090814]">
        <CalendarView 
          tasks={tasks}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
        />
      </div>

      {/* Charts & Analytics */}
      <div className="border-t border-white/5 bg-slate-950/40">
        <Analytics tasks={tasks} />
      </div>

      {/* Immersive Focus Pomodoro Arena */}
      <div className="border-t border-white/5 bg-slate-950/10">
        <FocusTimer onFocusStateChange={setActiveFocus} />
      </div>

      {/* Habits Consistency Engine */}
      <div className="border-t border-white/5 bg-slate-950/30">
        <Habits 
          habits={habits}
          onAddHabit={handleAddHabit}
          onToggleHabitDate={handleToggleHabitDate}
          onDeleteHabit={handleDeleteHabit}
        />
      </div>

      {/* FAQ & Support Section */}
      <div className="border-t border-white/5 bg-slate-950/20">
        <FAQ />
      </div>

      {/* Conversational Mentor Companion Widget */}
      <ChatWidget tasks={tasks} />

      {/* Secure Auth Management Console Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />

      {/* Premium footer */}
      <Footer />
    </div>
  );
}
