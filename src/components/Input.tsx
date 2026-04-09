import React from 'react';
import { cn } from '../lib/utils';

interface InputProps {
  label: string;
  error?: string;
  type?: string;
  children?: React.ReactNode;
  value?: any;
  onChange?: (e: any) => void;
  placeholder?: string;
  className?: string;
  [key: string]: any;
}

export const Input = ({ label, error, className, type = 'text', children, value, onChange, placeholder, ...props }: InputProps) => {
  const baseClasses = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 transition-all focus:border-electric-purple/50 focus:outline-none focus:ring-1 focus:ring-electric-purple/50";
  
  const commonProps = {
    value,
    onChange,
    placeholder,
    ...props
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-xs font-bold uppercase tracking-widest text-white/40">{label}</label>
      {type === 'textarea' ? (
        <textarea 
          className={cn(baseClasses, "min-h-[100px] resize-none")} 
          {...commonProps} 
        />
      ) : type === 'select' ? (
        <select 
          className={cn(baseClasses, "appearance-none")} 
          {...commonProps} 
        >
          {children}
        </select>
      ) : (
        <input 
          type={type} 
          className={baseClasses} 
          {...commonProps} 
        />
      )}
      {error && <p className="text-[10px] font-bold text-rose-400">{error}</p>}
    </div>
  );
};
