import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Truck, 
  Factory, 
  BarChart3, 
  Users, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'inventory', label: 'Inventory', icon: Truck },
  { id: 'production', label: 'Production', icon: Factory },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'customers', label: 'Customers', icon: Users },
];

export const Sidebar = ({ activeModule, setActiveModule, collapsed, setCollapsed }: SidebarProps) => {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 260 }}
      className="relative z-50 flex h-screen flex-col border-r border-white/10 bg-dark-bg/80 backdrop-blur-xl transition-all duration-300"
    >
      <div className="flex h-20 items-center justify-between px-6">
        {!collapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-purple shadow-[0_0_15px_rgba(160,32,240,0.5)]">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <span className="font-display text-xl font-bold tracking-tighter text-white">
              AERO<span className="text-electric-purple">KICK</span>
            </span>
          </motion.div>
        )}
        {collapsed && (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-purple mx-auto">
            <Zap className="h-6 w-6 text-white" />
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-2 px-3 py-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveModule(item.id)}
            className={cn(
              'group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200',
              activeModule === item.id 
                ? 'bg-electric-purple text-white shadow-[0_0_15px_rgba(160,32,240,0.3)]' 
                : 'text-white/60 hover:bg-white/5 hover:text-white'
            )}
          >
            <item.icon className={cn('h-5 w-5 shrink-0', activeModule === item.id ? 'text-white' : 'group-hover:text-electric-purple')} />
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-medium"
              >
                {item.label}
              </motion.span>
            )}
            {activeModule === item.id && (
              <motion.div
                layoutId="active-pill"
                className="absolute left-0 h-6 w-1 rounded-r-full bg-white"
              />
            )}
          </button>
        ))}
      </nav>

      <div className="p-4">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex h-10 w-full items-center justify-center rounded-xl border border-white/10 text-white/60 hover:bg-white/5 hover:text-white"
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>
    </motion.aside>
  );
};
