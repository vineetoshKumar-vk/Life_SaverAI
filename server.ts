/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Initialize Google GenAI client
// User-Agent must be set to 'aistudio-build' for telemetry.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

/**
 * Intelligent wrapper around generateContent with:
 * 1. Automatic exponential backoff retries on transient errors (like 503, 429, 500, 504).
 * 2. Model fallback from "gemini-3.5-flash" to "gemini-3.1-flash-lite" if needed.
 */
async function generateWithRetry(params: any, attempts = 2, delay = 1000): Promise<any> {
  let lastError: any = null;
  const modelsToTry = [params.model, "gemini-3.1-flash-lite"];

  for (const model of modelsToTry) {
    let currentDelay = delay;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        console.log(`[Gemini Request] Model: ${model} | Attempt: ${attempt}`);
        const response = await ai.models.generateContent({
          ...params,
          model: model
        });
        return response;
      } catch (err: any) {
        lastError = err;
        console.log(`[Gemini Info] Alternative route evaluated for ${model} on attempt ${attempt}.`);

        // Standard retryable HTTP status codes
        const status = err.status || (err.error && err.error.code);
        const isRetryable = !status || status === 429 || status === 503 || status === 500 || status === 504;

        if (attempt < attempts && isRetryable) {
          await new Promise(resolve => setTimeout(resolve, currentDelay));
          currentDelay *= 1.5; // Exponential backoff factor
        } else {
          break; // Move to the next model (e.g. flash-lite) or throw if both models exhausted
        }
      }
    }
  }
  throw lastError;
}

// ==========================================
// Offline/Fallback Local Computation Engines
// ==========================================

function getFallbackAnalyses(tasks: any[], currentTimeStr: string) {
  const current = new Date(currentTimeStr || Date.now());
  const analyses = tasks.map((task: any) => {
    const deadline = new Date(task.deadline);
    const diffMs = deadline.getTime() - current.getTime();
    const diffHours = Math.max(1, diffMs / (1000 * 60 * 60));

    let priorityScore = 50;
    if (task.priority === "high") priorityScore = 85;
    else if (task.priority === "medium") priorityScore = 60;
    else priorityScore = 30;

    const urgencyScore = Math.min(100, Math.max(10, Math.round(100 - (diffHours / 2.4))));
    const difficultyScore = task.duration > 3 ? 75 : task.duration > 1 ? 50 : 25;
    const riskScore = Math.round((priorityScore + urgencyScore + difficultyScore) / 3);
    const riskLevel = riskScore > 75 ? "high" : riskScore > 40 ? "medium" : "low";
    const completionProbability = Math.max(15, 100 - riskScore);

    let reasoning = `Fallback offline metrics. Task duration of ${task.duration}h compared with a remaining deadline buffer of ${Math.round(diffHours)}h.`;
    let suggestedAction = `Allocate your next 20 minutes to outline the foundational blocks of this task.`;

    if (task.priority === "high" && diffHours < 12) {
      reasoning = "Imminent critical priority deadline. High risk of missing deadline due to close proximity.";
      suggestedAction = "Divert all active focus immediately to this item and execute the first subtask.";
    }

    return {
      taskId: task.id,
      priorityScore,
      urgencyScore,
      difficultyScore,
      riskScore,
      riskLevel,
      completionProbability,
      reasoning,
      suggestedAction
    };
  });

  return {
    analyses,
    generalCoachMessage: "⚠️ Note: Gemini is currently experiencing heavy load. I have compiled these metrics offline using LifeSaver emergency analytics."
  };
}

function getFallbackSchedule(tasks: any[], currentTimeStr: string, availableHours: number, energyLevel: string) {
  const morning: any[] = [];
  const afternoon: any[] = [];
  const evening: any[] = [];
  const night: any[] = [];

  const pending = tasks.filter(t => !t.completed);

  // Sort pending by priority/urgency
  const sorted = [...pending].sort((a, b) => {
    if (a.priority === "high" && b.priority !== "high") return -1;
    if (b.priority === "high" && a.priority !== "high") return 1;
    return (a.duration || 1) - (b.duration || 1);
  });

  let allocatedHours = 0;
  const maxHours = availableHours || 8;

  sorted.forEach((task: any, idx: number) => {
    const duration = Math.min(task.duration || 1.5, maxHours - allocatedHours);
    if (duration <= 0) return;

    allocatedHours += duration;

    // Distribute into periods
    let period: "morning" | "afternoon" | "evening" | "night" = "morning";
    let timeSlot = "09:00 AM - 10:30 AM";

    if (idx === 0) {
      period = "morning";
      timeSlot = "09:00 AM - 10:30 AM";
    } else if (idx === 1) {
      period = "afternoon";
      timeSlot = "01:30 PM - 03:00 PM";
    } else if (idx === 2) {
      period = "evening";
      timeSlot = "05:00 PM - 06:30 PM";
    } else {
      period = "night";
      timeSlot = "08:30 PM - 10:00 PM";
    }

    const item = {
      timeSlot,
      taskId: task.id,
      taskTitle: task.title,
      period,
      activity: `Deep-focus session on '${task.title}'. Eliminate notifications and use a 25-minute Pomodoro timer.`,
      duration
    };

    if (period === "morning") morning.push(item);
    else if (period === "afternoon") afternoon.push(item);
    else if (period === "evening") evening.push(item);
    else night.push(item);
  });

  return {
    morning,
    afternoon,
    evening,
    night,
    coachNotes: `⚠️ Backup Offline Timeline: Distributing up to ${maxHours} focus hours based on priority. (Gemini was unavailable, but your focus shouldn't stop).`
  };
}

function getFallbackBreakdown(taskTitle: string, duration: number) {
  return {
    subtasks: [
      { title: `Clarify constraints and gather all necessary resources/inputs for: ${taskTitle}.` },
      { title: `Deconstruct the work into a simple, high-level structural outline (10m).` },
      { title: `Execute the first block / initial draft focusing purely on draft completion (not perfection).` },
      { title: `Iterate on core parts and review requirements to fix any gaps.` },
      { title: `Polish, review formatting, and verify complete readiness of: ${taskTitle}.` }
    ]
  };
}

function getFallbackCoachInsights(tasks: any[], habits: any[], currentTimeStr: string) {
  const pendingCount = (tasks || []).filter((t: any) => !t.completed).length;
  const highPriorityPending = (tasks || []).filter((t: any) => !t.completed && t.priority === "high").length;

  let statusText = "Workload Balance Level: Moderate";
  let warnings: string[] = ["Keep an eye on upcoming deadlines."];
  let tips: string[] = ["Implement a Pomodoro timer for your next session."];

  if (highPriorityPending > 0) {
    statusText = `Tactical Alert: ${highPriorityPending} Critical Tasks Pending`;
    warnings = [
      `You have ${highPriorityPending} high-priority deadlines approaching.`,
      "Failing to break complex tasks down now creates bottleneck risk."
    ];
    tips = [
      "Select your single most important task and focus on it for 15 minutes right now.",
      "Clean up browser tabs and close social apps to create a distraction-free space."
    ];
  } else if (pendingCount > 0) {
    statusText = `Steady Progress: ${pendingCount} Active Targets`;
    warnings = ["Watch out for task accumulation over time."];
    tips = [
      "Try to check off 1 easy task early to build immediate operational momentum.",
      "Review your upcoming calendar items before logging off today."
    ];
  }

  return {
    statusText,
    warnings,
    tips,
    nextMilestone: pendingCount > 0 ? "Check off your highest priority task." : "Enjoy a well-deserved break!",
    recommendedBreakTimes: ["11:30 AM (10 mins)", "03:15 PM (15 mins)"],
    focusModeRecommended: highPriorityPending > 0,
    motivationQuote: "The secret of getting ahead is getting started. Do not wait for conditions to be perfect."
  };
}

function getFallbackChatCoach(messages: any[], tasks: any[]) {
  return {
    content: "Hi! Our AI connection is currently experiencing heavy load, so I am here in high-agency backup mode. Looking at your list, pick your most critical pending task. What's one tiny step you can take on it in the next 5 minutes? Let's get moving."
  };
}

const app = express();
const PORT = 3000;

// Enable robust CORS support for the AI Studio iframe/sandbox environments
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// API: Analyze Tasks
app.post("/api/analyze-tasks", async (req, res) => {
  try {
    const { tasks, current_time } = req.body;
    if (!tasks || !Array.isArray(tasks)) {
      return res.status(400).json({ error: "Invalid tasks payload" });
    }

    if (tasks.length === 0) {
      return res.json({ analyses: [], generalCoachMessage: "Add some tasks and deadlines to begin!" });
    }

    const prompt = `You are LifeSaver AI, a hyper-focused, supportive, and sharp AI productivity coach. 
Current Time: ${current_time || new Date().toISOString()}

Analyze the following tasks. For each task, evaluate risk, priority, urgency, difficulty, and calculate metrics.
Tasks to analyze:
${JSON.stringify(tasks, null, 2)}

Calculate:
1. Priority Score (0-100) based on impact and deadline proximity.
2. Urgency Score (0-100) based on deadline proximity and available hours.
3. Difficulty Score (0-100) based on task scope and complexity.
4. Risk Score (0-100) combining complexity, urgency, and duration vs time remaining.
5. Risk Level ('high', 'medium', 'low').
6. Completion Probability (0-100) - how likely the user is to finish it on time if they start now.
7. Explanatory reasoning and suggested immediate micro-actions.

Provide a general highly encouraging coaching message from LifeSaver AI summarizing the current stress situation.`;

    let result;
    try {
      const response = await generateWithRetry({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analyses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    taskId: { type: Type.STRING, description: "The ID of the task being analyzed." },
                    priorityScore: { type: Type.INTEGER, description: "Score from 0 to 100." },
                    urgencyScore: { type: Type.INTEGER, description: "Score from 0 to 100." },
                    difficultyScore: { type: Type.INTEGER, description: "Score from 0 to 100." },
                    riskScore: { type: Type.INTEGER, description: "Score from 0 to 100." },
                    riskLevel: { type: Type.STRING, enum: ["high", "medium", "low"] },
                    completionProbability: { type: Type.INTEGER, description: "Score from 0 to 100." },
                    reasoning: { type: Type.STRING, description: "Quick, concise logic on priority/risk." },
                    suggestedAction: { type: Type.STRING, description: "The immediate next tiny action (e.g., 'Open the doc and write 1 sentence')." }
                  },
                  required: ["taskId", "priorityScore", "urgencyScore", "difficultyScore", "riskScore", "riskLevel", "completionProbability", "reasoning", "suggestedAction"]
                }
              },
              generalCoachMessage: { type: Type.STRING, description: "A supportive, startup-style coaching summary." }
            },
            required: ["analyses", "generalCoachMessage"]
          }
        }
      });
      result = JSON.parse(response.text || "{}");
    } catch (apiError) {
      console.log("[Status] Utilizing offline computation module.");
      result = getFallbackAnalyses(tasks, current_time);
    }

    res.json(result);
  } catch (error: any) {
    console.log("[Status] Critical handler block triggered.");
    res.status(500).json({ error: error.message || "Failed to analyze tasks." });
  }
});

// API: Generate Schedule
app.post("/api/generate-schedule", async (req, res) => {
  try {
    const { tasks, current_time, available_hours, energy_level } = req.body;
    if (!tasks || !Array.isArray(tasks)) {
      return res.status(400).json({ error: "Invalid tasks payload" });
    }

    const availableHoursNum = available_hours || 8;
    const userEnergy = energy_level || "medium";

    const prompt = `You are an expert Daily Schedule Generator. 
We need to allocate available hours to accomplish as many tasks as possible, prioritizing critical ones.
Current Time: ${current_time || new Date().toISOString()}
User Available Focus Hours today: ${availableHoursNum} hours.
User Energy Level: ${userEnergy}.

Tasks List:
${JSON.stringify(tasks, null, 2)}

Distribute these tasks across 4 schedule periods: Morning, Afternoon, Evening, and Night.
Each schedule item must specify a structured time slot, period, a clear actionable description of what they should achieve during that block, and the estimated duration (which cannot exceed the available hours).
Format the return in structured JSON. Include general coach notes with practical advice.`;

    let result;
    try {
      const response = await generateWithRetry({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              morning: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeSlot: { type: Type.STRING, description: "e.g. '09:00 AM - 10:30 AM'" },
                    taskId: { type: Type.STRING, description: "The ID of the task." },
                    taskTitle: { type: Type.STRING },
                    period: { type: Type.STRING, enum: ["morning"] },
                    activity: { type: Type.STRING, description: "Specific actionable focus item." },
                    duration: { type: Type.NUMBER, description: "Allocated duration in hours (e.g. 1.5)" }
                  },
                  required: ["timeSlot", "taskId", "taskTitle", "period", "activity", "duration"]
                }
              },
              afternoon: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeSlot: { type: Type.STRING },
                    taskId: { type: Type.STRING },
                    taskTitle: { type: Type.STRING },
                    period: { type: Type.STRING, enum: ["afternoon"] },
                    activity: { type: Type.STRING },
                    duration: { type: Type.NUMBER }
                  },
                  required: ["timeSlot", "taskId", "taskTitle", "period", "activity", "duration"]
                }
              },
              evening: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeSlot: { type: Type.STRING },
                    taskId: { type: Type.STRING },
                    taskTitle: { type: Type.STRING },
                    period: { type: Type.STRING, enum: ["evening"] },
                    activity: { type: Type.STRING },
                    duration: { type: Type.NUMBER }
                  },
                  required: ["timeSlot", "taskId", "taskTitle", "period", "activity", "duration"]
                }
              },
              night: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeSlot: { type: Type.STRING },
                    taskId: { type: Type.STRING },
                    taskTitle: { type: Type.STRING },
                    period: { type: Type.STRING, enum: ["night"] },
                    activity: { type: Type.STRING },
                    duration: { type: Type.NUMBER }
                  },
                  required: ["timeSlot", "taskId", "taskTitle", "period", "activity", "duration"]
                }
              },
              coachNotes: { type: Type.STRING, description: "Short supportive notes about this schedule." }
            },
            required: ["morning", "afternoon", "evening", "night", "coachNotes"]
          }
        }
      });
      result = JSON.parse(response.text || "{}");
    } catch (apiError) {
      console.log("[Status] Utilizing offline schedule module.");
      result = getFallbackSchedule(tasks, current_time, availableHoursNum, userEnergy);
    }

    res.json(result);
  } catch (error: any) {
    console.log("[Status] Critical handler block triggered.");
    res.status(500).json({ error: error.message || "Failed to generate schedule." });
  }
});

// API: Breakdown Task
app.post("/api/breakdown-task", async (req, res) => {
  try {
    const { taskTitle, description, duration } = req.body;
    if (!taskTitle) {
      return res.status(400).json({ error: "Missing taskTitle" });
    }

    const prompt = `You are a productivity expert who breaks complex tasks into clear, highly actionable, byte-sized micro-subtasks.
Task Title: "${taskTitle}"
Description: "${description || "No description provided."}"
Duration: ${duration || 1} hours.

Break this task down into 4 to 6 logical, sequentially actionable micro-subtasks. 
Each subtask should be a simple sentence representing a clear chunk of work (e.g. "Research and gather 3 references", "Draft the outline of the intro section", "Write and format page 1").`;

    let result;
    try {
      const response = await generateWithRetry({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subtasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "The descriptive title of the subtask." }
                  },
                  required: ["title"]
                }
              }
            },
            required: ["subtasks"]
          }
        }
      });
      result = JSON.parse(response.text || "{}");
    } catch (apiError) {
      console.log("[Status] Utilizing offline breakdown module.");
      result = getFallbackBreakdown(taskTitle, duration || 1);
    }

    res.json(result);
  } catch (error: any) {
    console.log("[Status] Critical handler block triggered.");
    res.status(500).json({ error: error.message || "Failed to generate subtasks breakdown." });
  }
});

// API: AI Coach Insights
app.post("/api/coach-insights", async (req, res) => {
  try {
    const { tasks, habits, current_time } = req.body;

    const prompt = `You are the ultimate mentor and tough-love productivity coach.
Analyze the user's workload and habits to generate highly personalized coaching.
Current Time: ${current_time || new Date().toISOString()}

Tasks List:
${JSON.stringify(tasks || [], null, 2)}

Habits List:
${JSON.stringify(habits || [], null, 2)}

Provide an insightful report containing:
1. statusText: A bold, premium header summarizing their exact current state (e.g., "Critical: Preparation is your only shield today").
2. warnings: A list of 2-3 specific risks (e.g., "Resume update has a low completion probability because of your low energy").
3. tips: 2-3 tailored productivity hacks (e.g., "Eat the frog first. Do high priority tasks in your morning block").
4. nextMilestone: What should be their very next focus target.
5. recommendedBreakTimes: Dynamic break slots based on workload.
6. focusModeRecommended: Boolean indicating whether they need immediate high-concentration Pomodoro session.
7. motivationQuote: A strong, customized, ultra-modern quote. No standard cliches. Make it feel fresh and impactful (Notion/Linear style).`;

    let result;
    try {
      const response = await generateWithRetry({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              statusText: { type: Type.STRING },
              warnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              nextMilestone: { type: Type.STRING },
              recommendedBreakTimes: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              focusModeRecommended: { type: Type.BOOLEAN },
              motivationQuote: { type: Type.STRING }
            },
            required: ["statusText", "warnings", "tips", "nextMilestone", "recommendedBreakTimes", "focusModeRecommended", "motivationQuote"]
          }
        }
      });
      result = JSON.parse(response.text || "{}");
    } catch (apiError) {
      console.log("[Status] Utilizing offline coach insights module.");
      result = getFallbackCoachInsights(tasks, habits, current_time);
    }

    res.json(result);
  } catch (error: any) {
    console.log("[Status] Critical handler block triggered.");
    res.status(500).json({ error: error.message || "Failed to generate coach insights." });
  }
});

// API: Chat with AI Coach (Conversational)
app.post("/api/chat-coach", async (req, res) => {
  try {
    const { messages, tasks, current_time } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages payload" });
    }

    // Grab last 6 messages to preserve context
    const recentMessages = messages.slice(-6);

    const systemInstruction = `You are LifeSaver AI, the user's elite productivity mentor and emergency companion.
Your style is a perfect blend of high-agency support, tough-love clarity, and reassuring calm.
Think Vercel, Linear, Framer style: crisp, professional, extremely concise, and deeply action-oriented. No fluff.

The user is facing critical deadlines. Here is their current task registry:
${JSON.stringify(tasks || [], null, 2)}
Current Time: ${current_time || new Date().toISOString()}

Your goal in this chat is to help them overcome overwhelm, prioritize immediately, conquer task anxiety, and get them moving right away.
Provide highly practical micro-steps. Always focus on immediate action. No more than 3-4 sentences per response. Keep it razor-sharp and engaging.`;

    const formattedContents = recentMessages.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    let resultText;
    try {
      const response = await generateWithRetry({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
        }
      });
      resultText = response.text;
    } catch (apiError) {
      console.log("[Status] Utilizing offline conversational responder.");
      const fallback = getFallbackChatCoach(messages, tasks);
      resultText = fallback.content;
    }

    res.json({ content: resultText });
  } catch (error: any) {
    console.log("[Status] Critical handler block triggered.");
    res.status(500).json({ error: error.message || "Failed to chat with coach." });
  }
});

// Vite middleware setup for Development, and Static routing for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LifeSaver AI Server] Booted. Listening on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Critical failure booting server:", err);
});
