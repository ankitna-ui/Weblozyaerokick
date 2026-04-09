import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, ExternalLink, Clock, CheckCircle2, Truck, PackageCheck, ShoppingBag, Trash2, Eye, Mail, Phone, MapPin, Box } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { db } from '../db';
import { Order, OrderItem, Product, Customer } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { triggerConfetti } from '../lib/confetti';
import { useToast } from '../hooks/useToast';

export const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState<Partial<Order>>({
    orderNumber: `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    orderDate: new Date().toISOString().split('T')[0],
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    orderType: 'Retail',
    status: 'Pending',
    paymentStatus: 'Unpaid',
    paymentMethod: 'UPI',
    shippingAddress: '',
    totalAmount: 0,
    discountAmount: 0,
    taxAmount: 0,
    items: []
  });

  const loadData = async () => {
    const [o, p, c] = await Promise.all([
      db.orders.toArray(),
      db.products.toArray(),
      db.customers.toArray()
    ]);
    setOrders(o);
    setProducts(p);
    setCustomers(c);
  };

  useEffect(() => {
    loadData();
  }, []);

  const simulateDelivery = async (orderId: string) => {
    triggerConfetti();
    await db.orders.update(orderId, { status: 'Delivered', paymentStatus: 'Paid' });
    addToast('Order marked as delivered!', 'success');
    loadData();
  };

  const handleSave = async () => {
    try {
      await db.orders.add(formData as Order);
      addToast('Order created successfully', 'success');
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      addToast('Error creating order', 'error');
    }
  };

  const addItem = (sku: string, productName: string, price: number) => {
    const newItem: OrderItem = {
      sku,
      productName,
      variantInfo: 'Default',
      quantity: 1,
      unitPrice: price,
      total: price
    };
    const newItems = [...(formData.items || []), newItem];
    const total = newItems.reduce((sum, item) => sum + item.total, 0);
    setFormData({ ...formData, items: newItems, totalAmount: total, taxAmount: total * 0.18 });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20';
      case 'Shipped': return 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/20';
      case 'In Production': return 'bg-electric-purple/10 text-electric-purple border-electric-purple/20';
      case 'Pending': return 'bg-vibrant-orange/10 text-vibrant-orange border-vibrant-orange/20';
      case 'Cancelled': return 'bg-rose-400/10 text-rose-400 border-rose-400/20';
      default: return 'bg-white/10 text-white border-white/20';
    }
  };

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Sales <span className="text-electric-purple">Orders</span></h1>
          <p className="text-white/50">Track and manage customer orders across all channels.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="neon-purple" onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="glass-panel flex items-center gap-4 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-vibrant-orange/20 text-vibrant-orange">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/40">Pending</p>
            <p className="text-xl font-bold text-white">{orders.filter(o => o.status === 'Pending').length}</p>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-4 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-purple/20 text-electric-purple">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/40">In Production</p>
            <p className="text-xl font-bold text-white">{orders.filter(o => o.status === 'In Production').length}</p>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-4 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neon-cyan/20 text-neon-cyan">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/40">Shipped</p>
            <p className="text-xl font-bold text-white">{orders.filter(o => o.status === 'Shipped').length}</p>
          </div>
        </div>
        <div className="glass-panel flex items-center gap-4 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/40">Delivered</p>
            <p className="text-xl font-bold text-white">{orders.filter(o => o.status === 'Delivered').length}</p>
          </div>
        </div>
      </div>

      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search by order # or customer..."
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
                <th className="pb-4 font-medium">Order #</th>
                <th className="pb-4 font-medium">Date</th>
                <th className="pb-4 font-medium">Customer</th>
                <th className="pb-4 font-medium">Type</th>
                <th className="pb-4 font-medium">Total</th>
                <th className="pb-4 font-medium">Status</th>
                <th className="pb-4 font-medium">Payment</th>
                <th className="pb-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {filteredOrders.map((order) => (
                  <motion.tr 
                    key={order.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => {
                      setViewingOrder(order);
                      setIsViewModalOpen(true);
                    }}
                  >
                    <td className="py-4 font-mono text-xs text-neon-cyan">{order.orderNumber}</td>
                    <td className="py-4 text-white/60">{format(new Date(order.orderDate), 'MMM dd, yyyy')}</td>
                    <td className="py-4">
                      <p className="font-bold text-white">{order.customerName}</p>
                      <p className="text-[10px] text-white/40">{order.customerEmail}</p>
                    </td>
                    <td className="py-4">
                      <span className={cn(
                        'rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase',
                        order.orderType === 'Wholesale' ? 'bg-indigo-400/10 text-indigo-400' : 'bg-pink-400/10 text-pink-400'
                      )}>
                        {order.orderType}
                      </span>
                    </td>
                    <td className="py-4 font-bold text-white">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-4">
                      <span className={cn(
                        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                        getStatusColor(order.status)
                      )}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className={cn(
                        'text-[10px] font-bold',
                        order.paymentStatus === 'Paid' ? 'text-emerald-400' : 'text-rose-400'
                      )}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                        {order.status !== 'Delivered' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-emerald-400"
                            onClick={() => simulateDelivery(order.id!)}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                          setViewingOrder(order);
                          setIsViewModalOpen(true);
                        }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Order Detail Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={`Order Details: ${viewingOrder?.orderNumber}`}
        className="max-w-4xl"
      >
        {viewingOrder && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">Order Items</h3>
                    <span className={cn("rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider", getStatusColor(viewingOrder.status))}>
                      {viewingOrder.status}
                    </span>
                  </div>
                  <div className="space-y-6">
                    {viewingOrder.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0">
                        <div className="flex items-center gap-4">
                          <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                            <ShoppingBag className="h-8 w-8 text-electric-purple" />
                          </div>
                          <div>
                            <p className="text-lg font-bold text-white">{item.productName}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">{item.sku}</span>
                              <span className="h-1 w-1 rounded-full bg-white/20" />
                              <span className="text-[10px] font-bold text-neon-cyan uppercase tracking-widest">{item.variantInfo}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-white">{item.quantity} × {formatCurrency(item.unitPrice)}</p>
                          <p className="text-sm font-bold text-neon-cyan">{formatCurrency(item.total)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
                  <h3 className="text-xl font-bold text-white mb-6">Shipping & Delivery</h3>
                  <div className="flex gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-vibrant-orange/10 flex items-center justify-center shrink-0">
                      <Truck className="h-6 w-6 text-vibrant-orange" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Address</p>
                      <p className="text-lg text-white leading-relaxed">{viewingOrder.shippingAddress}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
                  <h3 className="text-xl font-bold text-white mb-6">Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40 font-medium">Subtotal</span>
                      <span className="text-white font-bold">{formatCurrency(viewingOrder.totalAmount - viewingOrder.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40 font-medium">Tax (GST 18%)</span>
                      <span className="text-white font-bold">{formatCurrency(viewingOrder.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40 font-medium">Discount</span>
                      <span className="text-rose-400 font-bold">-{formatCurrency(viewingOrder.discountAmount)}</span>
                    </div>
                    <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Total Amount</p>
                        <p className="text-3xl font-bold text-neon-cyan">{formatCurrency(viewingOrder.totalAmount)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
                  <h3 className="text-xl font-bold text-white mb-6">Customer Info</h3>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-electric-purple to-neon-cyan p-0.5">
                        <div className="h-full w-full rounded-[14px] bg-dark-bg flex items-center justify-center text-xl font-bold text-white">
                          {viewingOrder.customerName.charAt(0)}
                        </div>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-white">{viewingOrder.customerName}</p>
                        <p className="text-xs font-bold text-electric-purple uppercase tracking-widest">{viewingOrder.orderType}</p>
                      </div>
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-3 text-sm text-white/60">
                        <Mail className="h-4 w-4 text-white/20" />
                        {viewingOrder.customerEmail}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-white/60">
                        <Phone className="h-4 w-4 text-white/20" />
                        {viewingOrder.customerPhone}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Order" className="max-w-4xl">
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Input 
              label="Customer Name" 
              value={formData.customerName} 
              onChange={e => setFormData({ ...formData, customerName: e.target.value })} 
            />
            <Input 
              label="Customer Email" 
              value={formData.customerEmail} 
              onChange={e => setFormData({ ...formData, customerEmail: e.target.value })} 
            />
            <Input 
              label="Order Type" 
              type="select"
              value={formData.orderType} 
              onChange={e => setFormData({ ...formData, orderType: e.target.value as any })}
            >
              <option value="Retail">Retail</option>
              <option value="Wholesale">Wholesale</option>
            </Input>
            <Input 
              label="Payment Method" 
              type="select"
              value={formData.paymentMethod} 
              onChange={e => setFormData({ ...formData, paymentMethod: e.target.value as any })}
            >
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="COD">COD</option>
            </Input>
          </div>

          <Input 
            label="Shipping Address" 
            type="textarea"
            value={formData.shippingAddress} 
            onChange={e => setFormData({ ...formData, shippingAddress: e.target.value })} 
          />

          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <ShoppingBag className="h-5 w-5 text-electric-purple" />
              Order Items
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {products.map(p => (
                <div key={p.id} className="flex items-center justify-between rounded-xl bg-white/5 p-3">
                  <div>
                    <p className="text-sm font-bold text-white">{p.name}</p>
                    <p className="text-[10px] text-white/40">{formatCurrency(p.basePrice)}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => addItem(p.styleCode, p.name, p.basePrice)}>
                    Add
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {formData.items?.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-xl border border-white/10 p-3">
                  <div>
                    <p className="text-sm font-bold text-white">{item.productName}</p>
                    <p className="text-[10px] text-white/40">{item.sku}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-bold text-white">{formatCurrency(item.total)}</p>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-rose-400"
                      onClick={() => {
                        const newItems = formData.items?.filter((_, i) => i !== idx);
                        const total = newItems?.reduce((sum, item) => sum + item.total, 0) || 0;
                        setFormData({ ...formData, items: newItems, totalAmount: total, taxAmount: total * 0.18 });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-6">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-widest">Total Amount</p>
              <p className="text-2xl font-bold text-neon-cyan">{formatCurrency(formData.totalAmount || 0)}</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button variant="neon-purple" onClick={handleSave}>Create Order</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
