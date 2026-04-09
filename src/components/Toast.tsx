import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from '../lib/utils';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

export const ToastContainer = ({ toasts, removeToast }: ToastContainerProps) => {
  return (
    <div className="fixed right-6 top-6 z-[100] flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
};

interface ToastItemProps {
  toast: Toast;
  onRemove: () => void;
  key?: string;
}

const ToastItem = ({ toast, onRemove }: ToastItemProps) => {
  useEffect(() => {
    const timer = setTimeout(onRemove, 5000);
    return () => clearTimeout(timer);
  }, [onRemove]);

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-400" />,
    error: <AlertCircle className="h-5 w-5 text-rose-400" />,
    info: <Info className="h-5 w-5 text-neon-cyan" />,
  };

  const borders = {
    success: 'border-emerald-400/20 shadow-[0_0_15px_rgba(52,211,153,0.2)]',
    error: 'border-rose-400/20 shadow-[0_0_15px_rgba(251,113,113,0.2)]',
    info: 'border-neon-cyan/20 shadow-[0_0_15px_rgba(0,240,255,0.2)]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.9 }}
      className={cn(
        'flex w-80 items-center gap-3 rounded-2xl border bg-dark-bg/90 p-4 backdrop-blur-xl',
        borders[toast.type]
      )}
    >
      <div className="shrink-0">{icons[toast.type]}</div>
      <p className="flex-1 text-sm font-medium text-white">{toast.message}</p>
      <button onClick={onRemove} className="text-white/40 hover:text-white">
        <X className="h-4 w-4" />
      </button>
      
      {/* Progress Bar */}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: 5, ease: 'linear' }}
        className={cn(
          'absolute bottom-0 left-0 h-1 rounded-full',
          toast.type === 'success' && 'bg-emerald-400',
          toast.type === 'error' && 'bg-rose-400',
          toast.type === 'info' && 'bg-neon-cyan'
        )}
      />
    </motion.div>
  );
};
