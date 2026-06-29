import React, { useState, useEffect } from "react";
import { Bell, BellRing, BellOff, AlertTriangle, Check, RefreshCw, HelpCircle, ExternalLink } from "lucide-react";
import { Task } from "../types";

interface NotificationCenterProps {
  tasks: Task[];
}

export default function NotificationCenter({ tasks }: NotificationCenterProps) {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );
  const [alertedTaskIds, setAlertedTaskIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("lifesaver_alerted_tasks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  // Custom threshold in hours (defaults to 2 hours)
  const [thresholdHours, setThresholdHours] = useState<number>(2);
  const [lastCheckTime, setLastCheckTime] = useState<string>("Never");
  const [inAppAlerts, setInAppAlerts] = useState<{ id: string; title: string; message: string; time: string }[]>([]);

  // Keep track of alerted tasks in localStorage
  useEffect(() => {
    localStorage.setItem("lifesaver_alerted_tasks", JSON.stringify(alertedTaskIds));
  }, [alertedTaskIds]);

  // Request browser notification permission
  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      console.warn("This browser does not support desktop notifications.");
      return;
    }
    try {
      const status = await Notification.requestPermission();
      setPermission(status);
    } catch (err) {
      console.error("Failed to request notification permission:", err);
    }
  };

  // The core check function
  const checkDeadlines = (isManualTrigger = false) => {
    const now = new Date();
    const activeAlerts: { id: string; title: string; message: string; time: string }[] = [];
    const newAlertedIds = [...alertedTaskIds];
    let triggeredCount = 0;

    // Filter to active high-priority tasks
    const highPriorityTasks = tasks.filter(t => t.priority === "high" && !t.completed);

    highPriorityTasks.forEach(task => {
      if (!task.deadline) return;
      const deadlineDate = new Date(task.deadline);
      const diffMs = deadlineDate.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      // Check if deadline is in the future AND within the threshold hours
      const isNearing = diffHours > 0 && diffHours <= thresholdHours;

      if (isNearing) {
        // If not already alerted for this task, trigger alert
        if (!newAlertedIds.includes(task.id) || isManualTrigger) {
          if (!newAlertedIds.includes(task.id)) {
            newAlertedIds.push(task.id);
          }
          triggeredCount++;

          const message = `High-Priority Task "${task.title}" is nearing its deadline! Only ${Math.ceil(diffHours * 60)} minutes remaining.`;

          // 1. Desktop Notification
          if (permission === "granted") {
            try {
              new Notification("⚠️ Crisis Looming: High-Priority Task Nearing!", {
                body: message,
                icon: "/icon.png",
                tag: `task-deadline-${task.id}`,
                requireInteraction: true
              });
            } catch (err) {
              console.error("Failed to spawn HTML5 Notification:", err);
            }
          }

          // 2. In-App Notification (fallback + double enforcement)
          activeAlerts.push({
            id: `alert-${task.id}-${Date.now()}`,
            title: task.title,
            message,
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
      }
    });

    if (newAlertedIds.length !== alertedTaskIds.length) {
      setAlertedTaskIds(newAlertedIds);
    }

    if (activeAlerts.length > 0) {
      setInAppAlerts(prev => [...activeAlerts, ...prev].slice(0, 5)); // Keep last 5
    }

    setLastCheckTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

    if (isManualTrigger) {
      return triggeredCount;
    }
  };

  // Every 1 hour background checking daemon
  useEffect(() => {
    // Run an initial check on load
    checkDeadlines();

    // Setup an hourly checking timer (1 hour = 3,600,000 milliseconds)
    const hourlyInterval = setInterval(() => {
      console.log("[Notification Daemon] Running hourly check...");
      checkDeadlines();
    }, 3600000);

    return () => clearInterval(hourlyInterval);
  }, [tasks, permission, thresholdHours, alertedTaskIds]);

  // Clear logged alerts
  const clearAlerts = () => {
    setInAppAlerts([]);
  };

  // Reset alerted tasks to allow testing/re-triggering same tasks
  const resetAlertedCache = () => {
    setAlertedTaskIds([]);
  };

  // Simulate checker immediately
  const handleManualCheck = () => {
    const triggered = checkDeadlines(true);
    if (triggered === 0) {
      // Create a friendly notification showing check happened but no tasks matched
      setInAppAlerts(prev => [
        {
          id: `info-${Date.now()}`,
          title: "Hourly Check Completed",
          message: "Scanned high-priority tasks. No active items are currently within the critical threshold.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ].slice(0, 5));
    }
  };

  const isIframe = typeof window !== "undefined" && window.self !== window.top;

  return (
    <div className="bg-black/40 backdrop-blur-xl p-5 rounded-2xl border border-white/5 text-slate-300 space-y-4 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-indigo-500/5 to-purple-500/5 rounded-bl-full pointer-events-none"></div>
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <BellRing className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Deadline Guard System</span>
        </div>
        <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono px-2 py-0.5 rounded-full font-bold">
          Proactive 1H Daemon
        </span>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Our background engine scans your registry every hour. If high-priority targets come within your alert window, it dispatches warnings.
      </p>

      {/* Permission Section */}
      <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            {permission === "granted" ? (
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            ) : permission === "denied" ? (
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
            ) : (
              <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            )}
            <span className="text-xs font-mono font-medium">
              Browser Alerts: <span className="capitalize text-white font-bold">{permission}</span>
            </span>
          </div>

          {permission !== "granted" && (
            <button
              onClick={requestNotificationPermission}
              className="px-2.5 py-1 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 text-[10px] font-mono font-bold rounded-lg border border-indigo-500/30 transition-all cursor-pointer"
            >
              Request Permission
            </button>
          )}
        </div>

        {isIframe && (
          <div className="flex items-start gap-1.5 text-[10px] text-yellow-400/90 leading-tight">
            <HelpCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>
              Inside standard iframes, desktop permission requests might be restricted. Open the app in a <strong>New Tab</strong> for best push notification delivery.
            </span>
          </div>
        )}
      </div>

      {/* Threshold Configuration */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-400">Alert Threshold:</span>
          <span className="text-white font-bold">{thresholdHours} Hour{thresholdHours > 1 ? "s" : ""}</span>
        </div>
        <input 
          type="range" 
          min="1" 
          max="12" 
          step="1"
          value={thresholdHours} 
          onChange={(e) => setThresholdHours(Number(e.target.value))}
          className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[9px] text-slate-500 font-mono">
          <span>1 Hr</span>
          <span>6 Hrs</span>
          <span>12 Hrs</span>
        </div>
      </div>

      {/* Control Station Actions */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleManualCheck}
          className="py-2 bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/20 text-xs text-indigo-300 rounded-xl font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          title="Scans task list immediately using current settings"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Test Guard</span>
        </button>
        <button
          onClick={resetAlertedCache}
          className="py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-xs text-slate-300 rounded-xl font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          title="Resets sent alert logs so same tasks can be alerted again"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Reset Log</span>
        </button>
      </div>

      {/* Status Bar */}
      <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono border-t border-white/5 pt-3">
        <span>Last Scan: {lastCheckTime}</span>
        <span>Registry Items: {tasks.filter(t => t.priority === "high" && !t.completed).length} High</span>
      </div>

      {/* In-App Alerts Display */}
      {inAppAlerts.length > 0 && (
        <div className="border-t border-white/5 pt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Alert Center Feed</span>
            <button 
              onClick={clearAlerts}
              className="text-[9px] text-slate-500 hover:text-slate-300 transition-colors font-mono cursor-pointer"
            >
              Clear Feed
            </button>
          </div>
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {inAppAlerts.map(alert => (
              <div 
                key={alert.id} 
                className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl text-xs flex gap-2 relative overflow-hidden group/alert"
              >
                <div className="absolute top-0 left-0 bottom-0 w-1 bg-red-500"></div>
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-semibold text-white truncate max-w-[150px]">{alert.title}</span>
                    <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">{alert.time}</span>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-normal">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
