import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'neon-purple' | 'neon-cyan';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, ...props }, ref) => {
    const variants = {
      primary: 'bg-electric-purple text-white hover:bg-electric-purple/90',
      secondary: 'bg-vibrant-orange text-white hover:bg-vibrant-orange/90',
      outline: 'border border-white/20 bg-transparent hover:bg-white/10 text-white',
      ghost: 'bg-transparent hover:bg-white/5 text-white',
      'neon-purple': 'bg-transparent border border-electric-purple text-electric-purple hover:bg-electric-purple hover:text-white shadow-[0_0_10px_rgba(160,32,240,0.3)]',
      'neon-cyan': 'bg-transparent border border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-white shadow-[0_0_10px_rgba(0,240,255,0.3)]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
      icon: 'p-2',
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        className={cn(
          'inline-flex items-center justify-center rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-electric-purple/50 disabled:opacity-50 disabled:pointer-events-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </motion.button>
    );
  }
);
