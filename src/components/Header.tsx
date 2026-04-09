import React from 'react';
import { Bell, Search, User, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';

interface HeaderProps {
  neonMode: boolean;
  setNeonMode: (mode: boolean) => void;
}

export const Header = ({ neonMode, setNeonMode }: HeaderProps) => {
  return (
    <header className="flex h-20 items-center justify-between border-b border-white/10 px-8 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search everything..."
            className="h-10 w-64 rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white placeholder:text-white/30 focus:border-electric-purple/50 focus:outline-none focus:ring-1 focus:ring-electric-purple/50"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={() => setNeonMode(!neonMode)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/60 hover:bg-white/5 hover:text-white transition-colors"
        >
          {neonMode ? <Sun className="h-5 w-5 text-neon-cyan" /> : <Moon className="h-5 w-5" />}
        </button>

        <div className="relative">
          <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/60 hover:bg-white/5 hover:text-white transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-vibrant-orange shadow-[0_0_8px_rgba(255,107,53,0.8)]" />
          </button>
        </div>

        <div className="flex items-center gap-3 border-l border-white/10 pl-6">
          <div className="text-right">
            <p className="text-sm font-bold text-white">Ankit Na</p>
            <p className="text-[10px] uppercase tracking-widest text-white/40">Super Admin</p>
          </div>
          <div className="h-10 w-10 overflow-hidden rounded-xl border-2 border-electric-purple/50 p-0.5">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Ankit" 
              alt="Avatar" 
              className="h-full w-full rounded-lg object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
