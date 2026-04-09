import React, { useState, useEffect } from 'react';
import { Plus, Factory, Calendar, Settings, Play, CheckCircle, XCircle, MoreVertical, Activity, Clock, Trash2, Eye } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { db } from '../db';
import { ProductionOrder, Product } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { useToast } from '../hooks/useToast';

export const Production = () => {
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<ProductionOrder | null>(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState<Partial<ProductionOrder>>({
    productId: '',
    quantityOrdered: 0,
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Planned',
    assignedMachine: 'Line A',
    startDate: new Date().toISOString().split('T')[0]
  });

  const loadData = async () => {
    const [po, p] = await Promise.all([
      db.productionOrders.toArray(),
      db.products.toArray()
    ]);
    setOrders(po);
    setProducts(p);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    try {
      const product = products.find(p => p.id === formData.productId);
      await db.productionOrders.add({
        ...formData,
        productName: product?.name || 'Unknown'
      } as ProductionOrder);
      addToast('Production order planned', 'success');
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      addToast('Error planning production', 'error');
    }
  };

  const updateStatus = async (id: string, status: any) => {
    await db.productionOrders.update(id, { status });
    addToast(`Order marked as ${status}`, 'info');
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Cancel this production order?')) {
      await db.productionOrders.delete(id);
      addToast('Order cancelled', 'info');
      loadData();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircle className="h-4 w-4 text-emerald-400" />;
      case 'In Progress': return <Play className="h-4 w-4 text-neon-cyan animate-pulse" />;
      case 'Planned': return <Clock className="h-4 w-4 text-vibrant-orange" />;
      case 'Cancelled': return <XCircle className="h-4 w-4 text-rose-400" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20';
      case 'In Progress': return 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/20';
      case 'Planned': return 'bg-vibrant-orange/10 text-vibrant-orange border-vibrant-orange/20';
      case 'Cancelled': return 'bg-rose-400/10 text-rose-400 border-rose-400/20';
      default: return 'bg-white/10 text-white border-white/20';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Production <span className="text-electric-purple">Planning</span></h1>
          <p className="text-white/50">Schedule manufacturing runs and monitor floor efficiency.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Machine Config
          </Button>
          <Button variant="neon-purple" onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Batch
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Active Line Status" className="lg:col-span-1">
          <div className="space-y-6">
            {['Line A', 'Line B', 'Line C'].map((line, idx) => (
              <div key={line} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{line}</span>
                  <span className={cn(
                    'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full',
                    idx === 2 ? 'bg-rose-400/10 text-rose-400' : 'bg-emerald-400/10 text-emerald-400'
                  )}>
                    {idx === 2 ? 'Maintenance' : 'Running'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: idx === 2 ? '0%' : idx === 1 ? '45%' : '82%' }}
                    className={cn(
                      'h-full rounded-full shadow-[0_0_10px_rgba(0,240,255,0.4)]',
                      idx === 2 ? 'bg-rose-400' : 'bg-neon-cyan'
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Production Queue" className="lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/40">
                  <th className="pb-4 font-medium">Batch ID</th>
                  <th className="pb-4 font-medium">Product</th>
                  <th className="pb-4 font-medium">Quantity</th>
                  <th className="pb-4 font-medium">Deadline</th>
                  <th className="pb-4 font-medium">Status</th>
                  <th className="pb-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.length > 0 ? orders.map((order) => (
                    <tr 
                      key={order.id} 
                      className="group hover:bg-white/5 transition-colors cursor-pointer"
                      onClick={() => {
                        setViewingOrder(order);
                        setIsViewModalOpen(true);
                      }}
                    >
                      <td className="py-4 font-mono text-xs text-neon-cyan">#PO-{order.id}</td>
                      <td className="py-4">
                        <p className="font-bold text-white">{order.productName}</p>
                        <p className="text-[10px] text-white/40">{order.assignedMachine}</p>
                      </td>
                      <td className="py-4 text-white/60">{order.quantityOrdered} Pairs</td>
                      <td className="py-4 text-white/60">{format(new Date(order.deadline), 'MMM dd')}</td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(order.status)}
                          <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                            {order.status}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" onClick={() => {
                            setViewingOrder(order);
                            setIsViewModalOpen(true);
                          }}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {order.status === 'Planned' && (
                            <Button variant="ghost" size="icon" className="text-neon-cyan" onClick={() => updateStatus(order.id!, 'In Progress')}>
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                          {order.status === 'In Progress' && (
                            <Button variant="ghost" size="icon" className="text-emerald-400" onClick={() => updateStatus(order.id!, 'Completed')}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="text-rose-400" onClick={() => handleDelete(order.id!)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-white/20">
                      <Factory className="mx-auto mb-2 h-10 w-10 opacity-20" />
                      <p>No active production orders</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Production Order Detail Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Production Order Details"
        className="max-w-2xl"
      >
        {viewingOrder && (
          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-electric-purple to-neon-cyan p-0.5">
                <div className="h-full w-full rounded-[22px] bg-dark-bg flex items-center justify-center">
                  <Factory className="h-10 w-10 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">{viewingOrder.productName}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider", getStatusColor(viewingOrder.status))}>
                    {viewingOrder.status}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/20" />
                  <span className="text-xs text-white/40">Assigned to {viewingOrder.assignedMachine}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Target Quantity</p>
                <p className="text-2xl font-bold text-white">{viewingOrder.quantityOrdered} Pairs</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Start Date</p>
                <p className="text-xl font-bold text-white">{format(new Date(viewingOrder.startDate), 'MMM dd, yyyy')}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Deadline</p>
                <p className="text-xl font-bold text-rose-400">{format(new Date(viewingOrder.deadline), 'MMM dd, yyyy')}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
              <h3 className="text-xl font-bold text-white mb-6">Production Progress</h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Status: {viewingOrder.status}</span>
                  <span className="text-neon-cyan font-bold">
                    {viewingOrder.status === 'Completed' ? '100%' : viewingOrder.status === 'In Progress' ? '45%' : '0%'}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-white/5 overflow-hidden border border-white/10">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ 
                      width: viewingOrder.status === 'Completed' ? '100%' : viewingOrder.status === 'In Progress' ? '45%' : '0%' 
                    }}
                    className={cn(
                      "h-full rounded-full",
                      viewingOrder.status === 'Completed' ? "bg-emerald-400" : "bg-electric-purple"
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <Clock className="h-5 w-5 text-vibrant-orange" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Estimated Completion</p>
                  <p className="text-xs text-white/40 mt-1">Based on current line speed, completion is expected by {format(new Date(viewingOrder.deadline), 'MMM dd')}.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <Activity className="h-5 w-5 text-neon-cyan" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Line Efficiency</p>
                  <p className="text-xs text-white/40 mt-1">Line {viewingOrder.assignedMachine.split(' ')[1]} is operating at 92% efficiency for this run.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Production Run">
        <div className="space-y-6">
          <Input 
            label="Product" 
            type="select"
            value={formData.productId} 
            onChange={e => setFormData({ ...formData, productId: e.target.value })}
          >
            <option value="">Select a product</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Input>
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Quantity" 
              type="number"
              value={formData.quantityOrdered} 
              onChange={e => setFormData({ ...formData, quantityOrdered: Number(e.target.value) })} 
            />
            <Input 
              label="Machine/Line" 
              type="select"
              value={formData.assignedMachine} 
              onChange={e => setFormData({ ...formData, assignedMachine: e.target.value })}
            >
              <option value="Line A">Line A</option>
              <option value="Line B">Line B</option>
              <option value="Line C">Line C</option>
            </Input>
          </div>
          <Input 
            label="Deadline" 
            type="date"
            value={formData.deadline} 
            onChange={e => setFormData({ ...formData, deadline: e.target.value })} 
          />
          <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="neon-purple" onClick={handleSave}>Plan Run</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
