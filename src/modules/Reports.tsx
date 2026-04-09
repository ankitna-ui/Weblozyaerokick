import React, { useState, useEffect } from 'react';
import { Download, FileText, PieChart, BarChart, TrendingUp, DollarSign } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import Chart from 'react-apexcharts';
import { db } from '../db';
import { formatCurrency } from '../lib/utils';
import { Order, Product } from '../types';

export const Reports = () => {
  const [stats, setStats] = useState({
    categoryData: [0, 0, 0, 0],
    totalRevenue: 0,
    orderCount: 0,
    avgOrderValue: 0
  });

  useEffect(() => {
    const calculateStats = async () => {
      const orders = await db.orders.toArray();
      const products = await db.products.toArray();
      
      const revenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
      
      // Calculate category distribution
      const categories = ['Men', 'Women', 'Kids', 'Unisex'];
      const distribution = categories.map(cat => {
        const catProducts = products.filter(p => p.category === cat).map(p => p.name);
        return orders.reduce((sum, order) => {
          const catItems = order.items.filter(item => catProducts.includes(item.productName));
          return sum + catItems.reduce((s, i) => s + i.total, 0);
        }, 0);
      });

      setStats({
        categoryData: distribution,
        totalRevenue: revenue,
        orderCount: orders.length,
        avgOrderValue: orders.length > 0 ? revenue / orders.length : 0
      });
    };
    calculateStats();
  }, []);

  const categoryOptions: any = {
    chart: { background: 'transparent', foreColor: '#fff' },
    labels: ['Men', 'Women', 'Kids', 'Unisex'],
    colors: ['#A020F0', '#00F0FF', '#FF6B35', '#10B981'],
    stroke: { show: false },
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '70%' } } },
    dataLabels: { enabled: false },
    tooltip: { theme: 'dark' }
  };

  const regionOptions: any = {
    chart: { toolbar: { show: false }, background: 'transparent', foreColor: '#ffffff60' },
    colors: ['#00F0FF'],
    plotOptions: { bar: { borderRadius: 8, columnWidth: '40%', distributed: true } },
    xaxis: { categories: ['North', 'South', 'East', 'West', 'Central'] },
    grid: { borderColor: '#ffffff10' },
    tooltip: { theme: 'dark' }
  };

  const regionSeries = [{ name: 'Sales', data: [450, 320, 210, 380, 290] }];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Analytics & <span className="text-electric-purple">Reports</span></h1>
          <p className="text-white/50">Deep dive into your business performance metrics.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export All
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Sales by Category" icon={<PieChart className="h-5 w-5" />}>
          <div className="h-[300px]">
            <Chart options={categoryOptions} series={stats.categoryData} type="donut" height="100%" />
          </div>
        </Card>

        <Card title="Regional Distribution" icon={<BarChart className="h-5 w-5" />}>
          <div className="h-[300px]">
            <Chart options={regionOptions} series={regionSeries} type="bar" height="100%" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="flex flex-col items-center justify-center text-center p-8">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
            <TrendingUp className="h-8 w-8" />
          </div>
          <h4 className="text-sm font-bold text-white/60 uppercase tracking-widest">Total Revenue</h4>
          <p className="mt-2 text-3xl font-bold text-white">{formatCurrency(stats.totalRevenue)}</p>
          <p className="mt-1 text-xs text-emerald-400">All time sales</p>
        </Card>

        <Card className="flex flex-col items-center justify-center text-center p-8">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-electric-purple/10 text-electric-purple">
            <DollarSign className="h-8 w-8" />
          </div>
          <h4 className="text-sm font-bold text-white/60 uppercase tracking-widest">Avg Order Value</h4>
          <p className="mt-2 text-3xl font-bold text-white">{formatCurrency(stats.avgOrderValue)}</p>
          <p className="mt-1 text-xs text-white/40">Per customer order</p>
        </Card>

        <Card className="flex flex-col items-center justify-center text-center p-8">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neon-cyan/10 text-neon-cyan">
            <FileText className="h-8 w-8" />
          </div>
          <h4 className="text-sm font-bold text-white/60 uppercase tracking-widest">Total Orders</h4>
          <p className="mt-2 text-3xl font-bold text-white">{stats.orderCount}</p>
          <p className="mt-1 text-xs text-white/40">Processed orders</p>
        </Card>
      </div>
    </div>
  );
};
