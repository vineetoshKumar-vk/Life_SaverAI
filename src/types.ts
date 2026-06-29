/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskAnalysis {
  priorityScore: number; // 0-100
  urgencyScore: number;  // 0-100
  difficultyScore: number; // 0-100
  riskScore: number;       // 0-100
  riskLevel: 'high' | 'medium' | 'low';
  completionProbability: number; // 0-100
  reasoning: string;
  suggestedAction: string;
}

export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO datetime or descriptive text
  duration: number; // in hours
  priority: 'high' | 'medium' | 'low';
  category: string; // e.g. "Work", "School", "Personal", "Freelance"
  energyLevel: 'high' | 'medium' | 'low';
  completed: boolean;
  subtasks: Subtask[];
  analysis: TaskAnalysis | null;
  createdAt: string;
}

export interface ScheduleItem {
  timeSlot: string; // e.g., "09:00 AM - 10:30 AM"
  taskId: string;
  taskTitle: string;
  period: 'morning' | 'afternoon' | 'evening' | 'night';
  activity: string; // Description of what to do
  duration: number; // hours
}

export interface DailyPlanner {
  morning: ScheduleItem[];
  afternoon: ScheduleItem[];
  evening: ScheduleItem[];
  night: ScheduleItem[];
  coachNotes: string;
}

export interface CoachInsight {
  statusText: string; // e.g., "Critical: Prep for interview today!"
  warnings: string[];
  tips: string[];
  nextMilestone: string;
  recommendedBreakTimes: string[];
  focusModeRecommended: boolean;
  motivationQuote: string;
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  completedDates: string[]; // YYYY-MM-DD list
  frequency: 'daily' | 'weekly';
}
