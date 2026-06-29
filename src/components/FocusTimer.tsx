/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Brain, CheckCircle, Flame } from "lucide-react";

interface FocusTimerProps {
  onFocusStateChange: (isActive: boolean) => void;
}

type AmbientTrack = "none" | "drone" | "space";

export default function FocusTimer({ onFocusStateChange }: FocusTimerProps) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  const [ambient, setAmbient] = useState<AmbientTrack>("none");
  const [isMuted, setIsMuted] = useState(false);

  // Web Audio synth refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ osc1?: OscillatorNode; osc2?: OscillatorNode; biquad?: BiquadFilterNode; gain?: GainNode; noiseNode?: AudioWorkletNode | AudioBufferSourceNode } | null>(null);

  // Timer Countdown logic
  useEffect(() => {
    let interval: any = null;

    if (isActive) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            // Alarm & toggle phase
            playSynthesizedBeep();
            setIsBreak(!isBreak);
            setMinutes(isBreak ? 25 : 5);
            setSeconds(0);
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, seconds, minutes, isBreak]);

  // Handle ambient synthesizer synthesis
  useEffect(() => {
    if (isActive && ambient !== "none" && !isMuted) {
      startAmbientSynth(ambient);
    } else {
      stopAmbientSynth();
    }
    return () => stopAmbientSynth();
  }, [isActive, ambient, isMuted]);

  // Synchronize top-level focus state with Navbar
  useEffect(() => {
    onFocusStateChange(isActive);
  }, [isActive]);

  // Synthesize soft alarm sound
  const playSynthesizedBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.error(e);
    }
  };

  // Synthesize Deep Focus Drone or White Space
  const startAmbientSynth = (type: AmbientTrack) => {
    try {
      stopAmbientSynth(); // clean first

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.06, ctx.currentTime);

      if (type === "drone") {
        // Multi-oscillator deep relaxing drone (110Hz, 55Hz, 165Hz)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const biquad = ctx.createBiquadFilter();

        osc1.type = "sawtooth";
        osc1.frequency.setValueAtTime(55, ctx.currentTime); // sub

        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(110, ctx.currentTime); // root

        // slow filter LFO effect
        biquad.type = "lowpass";
        biquad.frequency.setValueAtTime(180, ctx.currentTime);
        biquad.Q.setValueAtTime(1.5, ctx.currentTime);

        osc1.connect(biquad);
        osc2.connect(biquad);
        biquad.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();

        nodesRef.current = { osc1, osc2, biquad, gain };
      } else if (type === "space") {
        // Programmatic Pinkish-White Noise Space hum
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        // Simple random white noise generator
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;
        noiseNode.loop = true;

        const biquad = ctx.createBiquadFilter();
        biquad.type = "lowpass";
        biquad.frequency.setValueAtTime(120, ctx.currentTime); // extremely muffled cosmic rumble

        noiseNode.connect(biquad);
        biquad.connect(gain);
        gain.connect(ctx.destination);

        noiseNode.start();

        nodesRef.current = { noiseNode, biquad, gain };
      }
    } catch (e) {
      console.error("Synthesizer error:", e);
    }
  };

  const stopAmbientSynth = () => {
    if (nodesRef.current) {
      try {
        nodesRef.current.osc1?.stop();
        nodesRef.current.osc2?.stop();
        if (nodesRef.current.noiseNode && "stop" in nodesRef.current.noiseNode) {
          (nodesRef.current.noiseNode as any).stop();
        }
      } catch (e) {}
      nodesRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  const toggleStart = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setMinutes(25);
    setSeconds(0);
    stopAmbientSynth();
  };

  // Progress percentage
  const totalDuration = isBreak ? 5 * 60 : 25 * 60;
  const elapsed = totalDuration - (minutes * 60 + seconds);
  const percentage = Math.min(100, Math.round((elapsed / totalDuration) * 100));

  // AI focus encouraging prompts
  const getCoachingPrompt = () => {
    if (!isActive) return "Deep focus demands silence. Turn on your ambient frequency, silence notifications, and hit Start.";
    if (isBreak) return "Block accomplished. Step away from the screen. Walk for 2 minutes, hydrate, stretch.";
    if (minutes > 15) return "Excellent start. Focus on the single micro-task at hand. The hardest part is already done.";
    if (minutes > 5) return "Midway mark. Keep your attention locked. Procrastination is a chemical trap, bypass it.";
    return "Final sprint. Finish this block strong. Your reward and break is minutes away!";
  };

  return (
    <section id="focus-timer" className="py-12 px-4 md:px-8 max-w-5xl mx-auto relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="bg-black/40 backdrop-blur-xl p-8 md:p-12 rounded-3xl border border-white/5 shadow-2xl flex flex-col md:flex-row items-center gap-10">
        
        {/* Left Circular Progress Ring */}
        <div className="relative w-56 h-56 flex items-center justify-center flex-shrink-0">
          <svg className="absolute w-full h-full -rotate-90">
            <circle
              cx="112"
              cy="112"
              r="96"
              className="stroke-slate-800/60 fill-none"
              strokeWidth="6"
            />
            <circle
              cx="112"
              cy="112"
              r="96"
              className="stroke-indigo-500 fill-none transition-all duration-1000"
              strokeWidth="6"
              strokeDasharray={603}
              strokeDashoffset={603 - (603 * percentage) / 100}
              strokeLinecap="round"
            />
          </svg>

          {/* Time text centered */}
          <div className="text-center z-10 space-y-0.5">
            <span className="block text-4xl sm:text-5xl font-mono font-bold tracking-tight text-white">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
              {isBreak ? "Break Period" : "Deep Focus"}
            </span>
          </div>
        </div>

        {/* Right Configuration & Coach Panel */}
        <div className="flex-1 space-y-6 text-center md:text-left w-full">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-mono text-indigo-300 mb-3 uppercase tracking-wider">
              <Brain className="w-3 h-3 text-indigo-400" />
              <span>Immersive Focus Arena</span>
            </div>
            <h2 className="text-3xl font-display font-bold text-white tracking-tight">
              {isBreak ? "Recharge Core" : "The Anti-Distraction Gate"}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Bypass procrastination using programmatic bio-acoustic focus frequencies.
            </p>
          </div>

          {/* AI Focus Directives */}
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-xs text-slate-300 leading-relaxed italic relative">
            <div className="absolute top-2 right-3">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            </div>
            <span className="font-bold text-indigo-300 block mb-1 font-mono">⚡ Coach Directive:</span>
            "{getCoachingPrompt()}"
          </div>

          {/* Synthesizer Selector & Mute Controls */}
          <div className="flex flex-wrap items-center gap-3.5 justify-center md:justify-start text-xs font-mono">
            <span className="text-slate-400">Focus Frequencies:</span>
            <div className="flex bg-white/5 border border-white/5 rounded-xl p-1">
              {(["none", "drone", "space"] as const).map((track) => (
                <button
                  key={track}
                  onClick={() => setAmbient(track)}
                  className={`px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                    ambient === track ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {track === "none" ? "Silent" : track === "drone" ? "🎛️ Synth Hum" : "🌌 Space Noise"}
                </button>
              ))}
            </div>

            {/* Mute toggle */}
            {ambient !== "none" && (
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 transition-colors cursor-pointer"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-green-400" />}
              </button>
            )}
          </div>

          {/* Control Buttons */}
          <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start">
            <button
              onClick={toggleStart}
              className={`px-6 py-3.5 text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ${
                isActive 
                  ? "bg-amber-600/20 text-amber-300 border border-amber-500/30 hover:bg-amber-600/30" 
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20"
              }`}
              id="focus-play-pause"
            >
              {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              <span>{isActive ? "Pause Session" : "Enter Focus Arena"}</span>
            </button>

            <button
              onClick={resetTimer}
              className="px-5 py-3.5 text-xs bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              title="Reset timer"
              id="focus-reset"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
