import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { 
  DollarSign, 
  ShoppingCart, 
  AlertTriangle, 
  Activity,
  ArrowRight,
  Package,
  Factory
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { db } from '../db';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    lowStock: 0,
    efficiency: 85
  });
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [activeProduction, setActiveProduction] = useState<any[]>([]);

  useEffect(() => {
    const loadStats = async () => {
      const orders = await db.orders.toArray();
      const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
      const products = await db.products.toArray();
      const production = await db.productionOrders.where('status').equals('In Progress').toArray();
      
      let lowStockCount = 0;
      const lowItems: any[] = [];
      products.forEach(p => {
        p.variants.forEach(v => {
          if (v.quantity < v.safetyStock) {
            lowStockCount++;
            lowItems.push({ ...v, productName: p.name });
          }
        });
      });

      setStats({
        totalSales,
        totalOrders: orders.length,
        lowStock: lowStockCount,
        efficiency: 92
      });
      setLowStockItems(lowItems.slice(0, 5));
      setRecentOrders(orders.slice(-5).reverse());
      setActiveProduction(production.slice(0, 3));
    };

    loadStats();
  }, []);

  const chartOptions: any = {
    chart: {
      toolbar: { show: false },
      background: 'transparent',
      foreColor: '#ffffff60',
    },
    colors: ['#A020F0', '#00F0FF'],
    stroke: { curve: 'smooth', width: 3 },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100, 100]
      }
    },
    grid: { borderColor: '#ffffff10', strokeDashArray: 4 },
    xaxis: {
      categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { formatter: (val: number) => `₹${val/1000}k` } },
    tooltip: { theme: 'dark' },
  };

  const chartSeries = [
    { name: 'Sales', data: [30, 40, 35, 50, 49, 60, 70] },
    { name: 'Orders', data: [20, 30, 25, 40, 39, 50, 60] },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Operational <span className="text-electric-purple">Overview</span></h1>
          <p className="text-white/50">Welcome back, here's what's happening with Aerokick today.</p>
        </div>
        <Button variant="neon-purple">
          <Activity className="mr-2 h-4 w-4" />
          Live Report
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Sales (MTD)" 
          value={formatCurrency(stats.totalSales)} 
          icon={<DollarSign className="h-6 w-6" />} 
          trend={12.5}
          trendLabel="vs last month"
          color="purple"
        />
        <StatCard 
          title="Total Orders" 
          value={stats.totalOrders} 
          icon={<ShoppingCart className="h-6 w-6" />} 
          trend={8.2}
          trendLabel="vs last week"
          color="cyan"
        />
        <StatCard 
          title="Low Stock Alerts" 
          value={stats.lowStock} 
          icon={<AlertTriangle className="h-6 w-6" />} 
          color="orange"
        />
        <StatCard 
          title="Prod. Efficiency" 
          value={`${stats.efficiency}%`} 
          icon={<Activity className="h-6 w-6" />} 
          trend={2.4}
          trendLabel="improvement"
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Sales Performance" className="lg:col-span-2">
          <div className="h-[300px] w-full">
            <Chart options={chartOptions} series={chartSeries} type="area" height="100%" />
          </div>
        </Card>

        <Card title="Low Stock Inventory" subtitle="Items below safety threshold">
          <div className="space-y-4">
            {lowStockItems.length > 0 ? lowStockItems.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-xl bg-white/5 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vibrant-orange/20 text-vibrant-orange">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{item.productName}</p>
                    <p className="text-[10px] text-white/40">{item.sku}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-rose-400">{item.quantity}</p>
                  <p className="text-[10px] text-white/30">Stock</p>
                </div>
              </div>
            )) : (
              <div className="flex h-40 flex-col items-center justify-center text-white/20">
                <Package className="mb-2 h-10 w-10" />
                <p>All stock levels healthy</p>
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full text-xs">
              View All Inventory <ArrowRight className="ml-2 h-3 w-3" />
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Recent Orders">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/40">
                  <th className="pb-4 font-medium">Order ID</th>
                  <th className="pb-4 font-medium">Customer</th>
                  <th className="pb-4 font-medium">Status</th>
                  <th className="pb-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="group hover:bg-white/5 transition-colors">
                    <td className="py-4 font-mono text-xs text-neon-cyan">{order.orderNumber}</td>
                    <td className="py-4">
                      <p className="font-bold text-white">{order.customerName}</p>
                      <p className="text-[10px] text-white/40">{order.orderType}</p>
                    </td>
                    <td className="py-4">
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                        order.status === 'Delivered' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-electric-purple/10 text-electric-purple'
                      )}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 text-right font-bold text-white">{formatCurrency(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Production Queue">
          <div className="space-y-4">
            {activeProduction.length > 0 ? activeProduction.map((order, i) => (
              <div key={order.id || i} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-electric-purple/20 text-electric-purple">
                      <Factory className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{order.productName}</h4>
                      <p className="text-xs text-white/40">{order.assignedMachine} • Batch #{order.id?.slice(0, 8)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">45%</p>
                    <p className="text-[10px] text-white/30">Complete</p>
                  </div>
                </div>
                <div className="mt-4 h-1.5 w-full rounded-full bg-white/10">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '45%' }}
                    className="h-full rounded-full bg-electric-purple shadow-[0_0_10px_rgba(160,32,240,0.5)]" 
                  />
                </div>
              </div>
            )) : (
              <div className="flex h-40 flex-col items-center justify-center text-white/20">
                <Factory className="mb-2 h-10 w-10" />
                <p>No active production runs</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
