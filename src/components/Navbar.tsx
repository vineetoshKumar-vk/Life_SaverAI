import React from "react";
import { Sparkles, Flame, Zap, ShieldAlert, Cpu, LogIn, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  streakCount: number;
  activeFocus: boolean;
  onScrollTo: (id: string) => void;
  onOpenAuth: () => void;
}

export default function Navbar({ streakCount, activeFocus, onScrollTo, onOpenAuth }: NavbarProps) {
  const { user, logout } = useAuth();

  const handleLogoutClick = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/40 border-b border-white/5 backdrop-blur-xl px-4 md:px-8 py-3.5 mx-auto max-w-7xl md:my-4 md:rounded-2xl shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => onScrollTo("hero")}
          id="navbar-brand"
        >
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Cpu className="w-4.5 h-4.5 text-white" />
            <div className="absolute inset-0 rounded-lg bg-indigo-500/20 blur-sm group-hover:blur-md transition-all"></div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                LifeSaver AI
              </span>
              <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 px-1.5 py-0.5 rounded-full font-mono uppercase font-semibold">
                Sleek v2
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono tracking-wider uppercase hidden sm:block">
              The Last-Minute Life Saver
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <button 
            onClick={() => onScrollTo("features")}
            className="hover:text-indigo-400 transition-colors font-sans cursor-pointer"
            id="nav-link-features"
          >
            Capabilities
          </button>
          <button 
            onClick={() => onScrollTo("dashboard")}
            className="hover:text-indigo-400 transition-colors font-sans cursor-pointer"
            id="nav-link-dashboard"
          >
            AI Dashboard
          </button>
          <button 
            onClick={() => onScrollTo("calendar")}
            className="hover:text-indigo-400 transition-colors font-sans cursor-pointer"
            id="nav-link-calendar"
          >
            Calendar View
          </button>
          <button 
            onClick={() => onScrollTo("focus-timer")}
            className="hover:text-indigo-400 transition-colors font-sans cursor-pointer"
            id="nav-link-focus"
          >
            Focus Arena
          </button>
        </div>

        {/* Action Widgets & Button */}
        <div className="flex items-center gap-2 md:gap-4 flex-wrap justify-end">
          {/* Active Status Indicators */}
          {activeFocus && (
            <div className="hidden lg:flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg text-xs text-indigo-400 animate-pulse font-mono font-medium">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>FOCUS ON</span>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-lg text-xs text-orange-400 font-mono font-bold">
            <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
            <span>{streakCount} Days</span>
          </div>

          {/* User Auth Buttons */}
          {user ? (
            <div className="flex items-center gap-2 bg-white/5 border border-white/5 p-1 rounded-xl">
              <div className="hidden lg:flex flex-col items-end px-2 font-mono text-[9px] text-slate-400">
                <span className="text-white font-sans font-semibold text-[10px] truncate max-w-[120px]">
                  {user.email?.split("@")[0]}
                </span>
                <span>Active Connection</span>
              </div>
              <button
                onClick={handleLogoutClick}
                className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                title="Disconnect from Firebase"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Login Secure</span>
            </button>
          )}

          <button
            onClick={() => onScrollTo("dashboard")}
            className="relative inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-white transition-all rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 cursor-pointer"
            id="nav-btn-dashboard"
          >
            <Zap className="w-3 h-3 text-cyan-400 fill-cyan-400" />
            <span>Add Task</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
