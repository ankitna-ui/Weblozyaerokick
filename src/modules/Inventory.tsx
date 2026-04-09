import React, { useState, useEffect } from 'react';
import { Plus, Search, History, ArrowLeftRight, AlertCircle, Package, Edit2, Trash2, Eye } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { db } from '../db';
import { RawMaterial, InventoryTransaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { useToast } from '../hooks/useToast';

export const Inventory = () => {
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'stock' | 'history'>('stock');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);
  const [viewingMaterial, setViewingMaterial] = useState<RawMaterial | null>(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState<Partial<RawMaterial>>({
    name: '',
    unit: 'piece',
    currentStock: 0,
    reorderLevel: 10,
    unitCost: 0,
    supplierName: '',
    leadTimeDays: 7
  });

  const loadData = async () => {
    const [m, t] = await Promise.all([
      db.rawMaterials.toArray(),
      db.transactions.orderBy('date').reverse().limit(20).toArray()
    ]);
    setMaterials(m);
    setTransactions(t);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    try {
      if (editingMaterial?.id) {
        await db.rawMaterials.put({ ...formData, id: editingMaterial.id } as RawMaterial);
        addToast('Material updated', 'success');
      } else {
        await db.rawMaterials.add(formData as RawMaterial);
        addToast('Material added', 'success');
      }
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      addToast('Error saving material', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this material?')) {
      await db.rawMaterials.delete(id);
      addToast('Material deleted', 'info');
      loadData();
    }
  };

  const filteredMaterials = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Inventory <span className="text-electric-purple">Management</span></h1>
          <p className="text-white/50">Raw materials, stock levels, and movement tracking.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <ArrowLeftRight className="mr-2 h-4 w-4" />
            Transfer Stock
          </Button>
          <Button variant="neon-purple" onClick={() => {
            setEditingMaterial(null);
            setFormData({ name: '', unit: 'piece', currentStock: 0, reorderLevel: 10, unitCost: 0, supplierName: '', leadTimeDays: 7 });
            setIsModalOpen(true);
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Material
          </Button>
        </div>
      </div>

      <div className="flex gap-4 border-b border-white/10">
        <button 
          onClick={() => setActiveTab('stock')}
          className={cn(
            'pb-4 text-sm font-bold transition-all',
            activeTab === 'stock' ? 'border-b-2 border-electric-purple text-white' : 'text-white/40 hover:text-white'
          )}
        >
          Current Stock
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={cn(
            'pb-4 text-sm font-bold transition-all',
            activeTab === 'history' ? 'border-b-2 border-electric-purple text-white' : 'text-white/40 hover:text-white'
          )}
        >
          Transaction History
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'stock' ? (
          <motion.div
            key="stock"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            <Card>
              <div className="mb-6 flex items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    placeholder="Search materials or suppliers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white focus:border-electric-purple/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-white/40">
                      <th className="pb-4 font-medium">Material Name</th>
                      <th className="pb-4 font-medium">Supplier</th>
                      <th className="pb-4 font-medium">Current Stock</th>
                      <th className="pb-4 font-medium">Unit Cost</th>
                      <th className="pb-4 font-medium">Status</th>
                      <th className="pb-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredMaterials.map((m) => (
                      <tr 
                        key={m.id} 
                        className="group hover:bg-white/5 transition-colors cursor-pointer"
                        onClick={() => {
                          setViewingMaterial(m);
                          setIsViewModalOpen(true);
                        }}
                      >
                        <td className="py-4">
                          <p className="font-bold text-white">{m.name}</p>
                          <p className="text-[10px] text-white/40">ID: {m.id}</p>
                        </td>
                        <td className="py-4 text-white/60">{m.supplierName}</td>
                        <td className="py-4">
                          <p className="font-bold text-white">{m.currentStock} {m.unit}</p>
                          <p className="text-[10px] text-white/30">Min: {m.reorderLevel}</p>
                        </td>
                        <td className="py-4 text-white/60">{formatCurrency(m.unitCost)}</td>
                        <td className="py-4">
                          {m.currentStock <= m.reorderLevel ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-rose-400">
                              <AlertCircle className="h-3 w-3" /> Low Stock
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase text-emerald-400">Healthy</span>
                          )}
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" onClick={() => {
                              setViewingMaterial(m);
                              setIsViewModalOpen(true);
                            }}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => {
                              setEditingMaterial(m);
                              setFormData(m);
                              setIsModalOpen(true);
                            }}>
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-rose-400" onClick={() => handleDelete(m.id!)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-white/40">
                      <th className="pb-4 font-medium">Date & Time</th>
                      <th className="pb-4 font-medium">SKU / Item</th>
                      <th className="pb-4 font-medium">Change</th>
                      <th className="pb-4 font-medium">Reason</th>
                      <th className="pb-4 font-medium">Reference</th>
                      <th className="pb-4 font-medium">User</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {transactions.map((t) => (
                      <tr key={t.id} className="group hover:bg-white/5 transition-colors">
                        <td className="py-4 text-white/60">{format(new Date(t.date), 'MMM dd, HH:mm')}</td>
                        <td className="py-4 font-mono text-xs text-neon-cyan">{t.sku}</td>
                        <td className="py-4">
                          <span className={cn(
                            'font-bold',
                            t.quantityChange > 0 ? 'text-emerald-400' : 'text-rose-400'
                          )}>
                            {t.quantityChange > 0 ? '+' : ''}{t.quantityChange}
                          </span>
                        </td>
                        <td className="py-4 text-white/60">{t.reason}</td>
                        <td className="py-4 text-white/40">#{t.referenceId}</td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-electric-purple/20 p-0.5">
                              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${t.user}`} className="rounded-full" />
                            </div>
                            <span className="text-xs text-white/60">{t.user}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Material Detail Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Material Details"
        className="max-w-2xl"
      >
        {viewingMaterial && (
          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-electric-purple to-neon-cyan p-0.5">
                <div className="h-full w-full rounded-[22px] bg-dark-bg flex items-center justify-center">
                  <Package className="h-10 w-10 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">{viewingMaterial.name}</h2>
                <p className="text-sm font-bold text-electric-purple uppercase tracking-widest mt-1">{viewingMaterial.unit} Unit</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Current Stock</p>
                <p className={cn(
                  "text-2xl font-bold",
                  viewingMaterial.currentStock <= viewingMaterial.reorderLevel ? "text-rose-400" : "text-white"
                )}>{viewingMaterial.currentStock}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Reorder Level</p>
                <p className="text-2xl font-bold text-white">{viewingMaterial.reorderLevel}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Unit Cost</p>
                <p className="text-2xl font-bold text-neon-cyan">{formatCurrency(viewingMaterial.unitCost)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Lead Time</p>
                <p className="text-2xl font-bold text-white">{viewingMaterial.leadTimeDays} Days</p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
              <h3 className="text-xl font-bold text-white mb-6">Supplier Information</h3>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center">
                  <ArrowLeftRight className="h-6 w-6 text-vibrant-orange" />
                </div>
                <div>
                  <p className="text-lg font-bold text-white">{viewingMaterial.supplierName}</p>
                  <p className="text-sm text-white/40">Primary Vendor</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">Stock Status</h3>
              <div className="h-4 w-full rounded-full bg-white/5 overflow-hidden border border-white/10">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((viewingMaterial.currentStock / (viewingMaterial.reorderLevel * 2)) * 100, 100)}%` }}
                  className={cn(
                    "h-full rounded-full",
                    viewingMaterial.currentStock <= viewingMaterial.reorderLevel ? "bg-rose-400" : "bg-emerald-400"
                  )}
                />
              </div>
              <p className="text-xs text-white/40 text-center">
                {viewingMaterial.currentStock <= viewingMaterial.reorderLevel 
                  ? "Critical: Stock below reorder level. Please replenish soon." 
                  : "Healthy: Stock levels are optimal for current production."}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingMaterial ? 'Edit Material' : 'Add New Material'}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Input 
              label="Material Name" 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
            />
            <Input 
              label="Unit" 
              type="select"
              value={formData.unit} 
              onChange={e => setFormData({ ...formData, unit: e.target.value })}
            >
              <option value="piece">Piece</option>
              <option value="sq ft">Sq Ft</option>
              <option value="meter">Meter</option>
              <option value="pair">Pair</option>
            </Input>
            <Input 
              label="Current Stock" 
              type="number"
              value={formData.currentStock} 
              onChange={e => setFormData({ ...formData, currentStock: Number(e.target.value) })} 
            />
            <Input 
              label="Reorder Level" 
              type="number"
              value={formData.reorderLevel} 
              onChange={e => setFormData({ ...formData, reorderLevel: Number(e.target.value) })} 
            />
            <Input 
              label="Unit Cost (INR)" 
              type="number"
              value={formData.unitCost} 
              onChange={e => setFormData({ ...formData, unitCost: Number(e.target.value) })} 
            />
            <Input 
              label="Supplier Name" 
              value={formData.supplierName} 
              onChange={e => setFormData({ ...formData, supplierName: e.target.value })} 
            />
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="neon-purple" onClick={handleSave}>Save Material</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
