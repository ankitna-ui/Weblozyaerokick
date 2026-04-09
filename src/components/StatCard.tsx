import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  trendLabel?: string;
  color?: 'purple' | 'cyan' | 'orange' | 'green';
}

export const StatCard = ({ title, value, icon, trend, trendLabel, color = 'purple' }: StatCardProps) => {
  const colors = {
    purple: 'text-electric-purple bg-electric-purple/10 border-electric-purple/20',
    cyan: 'text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20',
    orange: 'text-vibrant-orange bg-vibrant-orange/10 border-vibrant-orange/20',
    green: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  };

  return (
    <motion.div
      whileHover={{ translateY: -4 }}
      className="glass-panel relative overflow-hidden p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-white/40">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-white">{value}</h3>
          
          {trend !== undefined && (
            <div className="mt-4 flex items-center gap-2">
              <div className={cn(
                'flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                trend >= 0 ? 'bg-emerald-400/10 text-emerald-400' : 'bg-rose-400/10 text-rose-400'
              )}>
                {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {Math.abs(trend)}%
              </div>
              <span className="text-[10px] text-white/30">{trendLabel}</span>
            </div>
          )}
        </div>
        
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl border', colors[color])}>
          {icon}
        </div>
      </div>
      
      {/* Background Glow */}
      <div className={cn(
        'absolute -bottom-6 -right-6 h-24 w-24 rounded-full blur-3xl opacity-20',
        color === 'purple' && 'bg-electric-purple',
        color === 'cyan' && 'bg-neon-cyan',
        color === 'orange' && 'bg-vibrant-orange',
        color === 'green' && 'bg-emerald-400'
      )} />
    </motion.div>
  );
};
