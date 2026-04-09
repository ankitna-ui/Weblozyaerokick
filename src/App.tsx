/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './modules/Dashboard';
import { Products } from './modules/Products';
import { Orders } from './modules/Orders';
import { Inventory } from './modules/Inventory';
import { Production } from './modules/Production';
import { Reports } from './modules/Reports';
import { Customers } from './modules/Customers';
import { ToastContainer } from './components/Toast';
import { useToast } from './hooks/useToast';
import { seedDatabase } from './db';
import { cn } from './lib/utils';

export default function App() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [neonMode, setNeonMode] = useState(false);
  const { toasts, addToast, removeToast } = useToast();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await seedDatabase();
      setIsReady(true);
      addToast('System initialized successfully', 'success');
    };
    init();
  }, [addToast]);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard />;
      case 'products': return <Products />;
      case 'orders': return <Orders />;
      case 'inventory': return <Inventory />;
      case 'production': return <Production />;
      case 'reports': return <Reports />;
      case 'customers': return <Customers />;
      default: return <Dashboard />;
    }
  };

  if (!isReady) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-dark-bg">
        <div className="text-center">
          <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-electric-purple border-t-transparent mx-auto shadow-[0_0_20px_rgba(160,32,240,0.5)]" />
          <p className="font-display text-xl font-bold tracking-widest text-white animate-pulse">AEROKICK <span className="text-electric-purple">ERP</span></p>
          <p className="mt-2 text-xs text-white/40">Initializing secure database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'flex h-screen overflow-hidden transition-all duration-500',
      neonMode ? 'neon-mode' : ''
    )}>
      <Sidebar 
        activeModule={activeModule} 
        setActiveModule={setActiveModule} 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
      />
      
      <main className="relative flex flex-1 flex-col overflow-hidden">
        <Header neonMode={neonMode} setNeonMode={setNeonMode} />
        
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Background Decorative Elements */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-electric-purple/10 blur-[120px]" />
          <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-neon-cyan/10 blur-[120px]" />
          <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-vibrant-orange/5 blur-[150px]" />
        </div>
      </main>

      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <style dangerouslySetInnerHTML={{ __html: `
        .neon-mode {
          --color-electric-purple: #FF00FF;
          --color-neon-cyan: #39FF14;
          --color-vibrant-orange: #FF3131;
        }
        
        .neon-mode .glass-panel {
          border-color: rgba(255, 0, 255, 0.3);
          box-shadow: 0 0 20px rgba(255, 0, 255, 0.1);
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(160, 32, 240, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(160, 32, 240, 0.5);
        }
      `}} />
    </div>
  );
}
