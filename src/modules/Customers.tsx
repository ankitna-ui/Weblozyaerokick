import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Mail, Phone, MapPin, ExternalLink, Edit2, Trash2, Eye } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { db } from '../db';
import { Customer } from '../types';
import { formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../hooks/useToast';

export const Customers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    totalOrders: 0,
    totalSpent: 0
  });

  const loadCustomers = async () => {
    const data = await db.customers.toArray();
    setCustomers(data);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSave = async () => {
    try {
      if (editingCustomer?.id) {
        await db.customers.put({ ...formData, id: editingCustomer.id } as Customer);
        addToast('Customer updated', 'success');
      } else {
        await db.customers.add(formData as Customer);
        addToast('Customer added', 'success');
      }
      setIsModalOpen(false);
      loadCustomers();
    } catch (error) {
      addToast('Error saving customer', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this customer?')) {
      await db.customers.delete(id);
      addToast('Customer deleted', 'info');
      loadCustomers();
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Customer <span className="text-electric-purple">Database</span></h1>
          <p className="text-white/50">Manage your B2C and B2B client relationships.</p>
        </div>
        <Button variant="neon-purple" onClick={() => {
          setEditingCustomer(null);
          setFormData({ name: '', email: '', phone: '', address: '', totalOrders: 0, totalSpent: 0 });
          setIsModalOpen(true);
        }}>
          <UserPlus className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white focus:border-electric-purple/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {filteredCustomers.map((customer) => (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 transition-all hover:border-electric-purple/50 cursor-pointer"
                onClick={() => {
                  setViewingCustomer(customer);
                  setIsViewModalOpen(true);
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 overflow-hidden rounded-xl border-2 border-electric-purple/30 p-0.5">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${customer.name}`} className="h-full w-full rounded-lg bg-white/10" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{customer.name}</h4>
                      <p className="text-xs text-white/40">Customer since 2024</p>
                    </div>
                  </div>
                  <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                      setViewingCustomer(customer);
                      setIsViewModalOpen(true);
                    }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                      setEditingCustomer(customer);
                      setFormData(customer);
                      setIsModalOpen(true);
                    }}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-400" onClick={() => handleDelete(customer.id!)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-xs text-white/60">
                    <Mail className="h-3.5 w-3.5 text-electric-purple" />
                    {customer.email}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/60">
                    <Phone className="h-3.5 w-3.5 text-electric-purple" />
                    {customer.phone}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/60">
                    <MapPin className="h-3.5 w-3.5 text-electric-purple" />
                    <span className="line-clamp-1">{customer.address}</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-white/40">Total Spent</p>
                    <p className="text-sm font-bold text-emerald-400">{formatCurrency(customer.totalSpent)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-widest text-white/40">Orders</p>
                    <p className="text-sm font-bold text-white">{customer.totalOrders}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Card>

      {/* Customer Detail Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Customer Profile"
        className="max-w-2xl"
      >
        {viewingCustomer && (
          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-electric-purple to-neon-cyan p-0.5">
                <div className="h-full w-full rounded-[22px] bg-dark-bg flex items-center justify-center overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${viewingCustomer.name}`} className="h-full w-full" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">{viewingCustomer.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-400">Active Customer</span>
                  <span className="h-1 w-1 rounded-full bg-white/20" />
                  <span className="text-xs text-white/40">Member since Jan 2024</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-white">{viewingCustomer.totalOrders}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Lifetime Value</p>
                <p className="text-3xl font-bold text-neon-cyan">{formatCurrency(viewingCustomer.totalSpent)}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 space-y-6">
              <h3 className="text-xl font-bold text-white">Contact Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Email Address</p>
                  <div className="flex items-center gap-3 text-white">
                    <Mail className="h-4 w-4 text-electric-purple" />
                    {viewingCustomer.email}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Phone Number</p>
                  <div className="flex items-center gap-3 text-white">
                    <Phone className="h-4 w-4 text-neon-cyan" />
                    {viewingCustomer.phone}
                  </div>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Primary Address</p>
                  <div className="flex items-start gap-3 text-white">
                    <MapPin className="h-4 w-4 text-vibrant-orange mt-1" />
                    <p className="leading-relaxed">{viewingCustomer.address}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}>
        <div className="space-y-6">
          <Input 
            label="Full Name" 
            value={formData.name} 
            onChange={e => setFormData({ ...formData, name: e.target.value })} 
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Email Address" 
              type="email"
              value={formData.email} 
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
            />
            <Input 
              label="Phone Number" 
              value={formData.phone} 
              onChange={e => setFormData({ ...formData, phone: e.target.value })} 
            />
          </div>
          <Input 
            label="Address" 
            type="textarea"
            value={formData.address} 
            onChange={e => setFormData({ ...formData, address: e.target.value })} 
          />
          <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="neon-purple" onClick={handleSave}>Save Customer</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
