import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, MoreVertical, Edit2, Trash2, Eye, X, Layers, Box } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { db } from '../db';
import { Product, ProductVariant, BOMItem, Category } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../hooks/useToast';

export const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const { addToast } = useToast();

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: 'Unisex',
    styleCode: '',
    basePrice: 0,
    costPrice: 0,
    gstRate: 18,
    hsnCode: '',
    description: '',
    brand: 'Aerokick',
    season: 'Summer',
    launchDate: new Date().toISOString().split('T')[0],
    variants: [],
    bom: []
  });

  const loadProducts = async () => {
    const data = await db.products.toArray();
    setProducts(data);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSave = async () => {
    try {
      if (editingProduct?.id) {
        await db.products.put({ ...formData, id: editingProduct.id } as Product);
        addToast('Product updated successfully', 'success');
      } else {
        await db.products.add(formData as Product);
        addToast('Product added successfully', 'success');
      }
      setIsModalOpen(false);
      loadProducts();
    } catch (error) {
      addToast('Error saving product', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await db.products.delete(id);
      addToast('Product deleted', 'info');
      loadProducts();
    }
  };

  const addVariant = () => {
    const newVariant: ProductVariant = {
      sku: `${formData.styleCode || 'PROD'}-${Math.random().toString(36).substring(7).toUpperCase()}`,
      color: '',
      size: 8,
      quantity: 0,
      safetyStock: 5,
      weight: 400,
      imageUrl: `https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400&h=400&shoe=${Math.random()}`
    };
    setFormData({ ...formData, variants: [...(formData.variants || []), newVariant] });
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.styleCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Product <span className="text-electric-purple">Catalog</span></h1>
          <p className="text-white/50">Manage your sneaker collections and variant matrix.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="neon-purple" onClick={() => {
            setEditingProduct(null);
            setFormData({
              name: '',
              category: 'Unisex',
              styleCode: '',
              basePrice: 0,
              costPrice: 0,
              gstRate: 18,
              hsnCode: '',
              description: '',
              brand: 'Aerokick',
              season: 'Summer',
              launchDate: new Date().toISOString().split('T')[0],
              variants: [],
              bom: []
            });
            setIsModalOpen(true);
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search by name or style code..."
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
                <th className="pb-4 font-medium">Product</th>
                <th className="pb-4 font-medium">Category</th>
                <th className="pb-4 font-medium">Style Code</th>
                <th className="pb-4 font-medium">Variants</th>
                <th className="pb-4 font-medium">Total Stock</th>
                <th className="pb-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {filteredProducts.map((product) => {
                  const totalStock = product.variants.reduce((sum, v) => sum + v.quantity, 0);
                  return (
                    <motion.tr 
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group hover:bg-white/5 transition-colors cursor-pointer"
                      onClick={() => {
                        setViewingProduct(product);
                        setIsViewModalOpen(true);
                      }}
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 overflow-hidden rounded-lg border border-white/10">
                            <img 
                              src={product.variants[0]?.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=200&h=200'} 
                              alt={product.name} 
                              className="h-full w-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-white">{product.name}</p>
                            <p className="text-[10px] text-white/40">{product.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-white/60">
                          {product.category}
                        </span>
                      </td>
                      <td className="py-4 font-mono text-xs text-neon-cyan">{product.styleCode}</td>
                      <td className="py-4 text-white/60">{product.variants.length} Colors/Sizes</td>
                      <td className="py-4 font-bold text-white">{totalStock}</td>
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" onClick={() => {
                            setViewingProduct(product);
                            setIsViewModalOpen(true);
                          }}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => {
                            setEditingProduct(product);
                            setFormData(product);
                            setIsModalOpen(true);
                          }}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-rose-400" onClick={() => handleDelete(product.id!)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </Card>

      {/* View Detail Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Product Details"
        className="max-w-4xl"
      >
        {viewingProduct && (
          <div className="space-y-8">
            <div className="flex flex-col gap-8 md:flex-row">
              <div className="w-full md:w-1/2 space-y-4">
                <div className="aspect-square overflow-hidden rounded-3xl border border-white/10 bg-white/5">
                  <img 
                    src={viewingProduct.variants[0]?.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800&h=800'} 
                    alt={viewingProduct.name}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {viewingProduct.variants.slice(1, 5).map((v, i) => (
                    <div key={i} className="aspect-square overflow-hidden rounded-xl border border-white/10 bg-white/5">
                      <img src={v.imageUrl} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-electric-purple">{viewingProduct.brand}</span>
                    <span className="h-1 w-1 rounded-full bg-white/20" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">{viewingProduct.category}</span>
                  </div>
                  <h2 className="text-4xl font-bold text-white">{viewingProduct.name}</h2>
                  <p className="mt-2 text-sm text-white/60 leading-relaxed">{viewingProduct.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/5 p-4 border border-white/5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Base Price</p>
                    <p className="text-2xl font-bold text-neon-cyan">{formatCurrency(viewingProduct.basePrice)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4 border border-white/5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">Style Code</p>
                    <p className="text-lg font-mono font-bold text-white">{viewingProduct.styleCode}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white">Available Variants</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {viewingProduct.variants.map((v, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl bg-white/5 p-3 border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full border border-white/20" style={{ backgroundColor: v.color.toLowerCase() }} />
                          <div>
                            <p className="text-sm font-bold text-white">Size {v.size} - {v.color}</p>
                            <p className="text-[10px] text-white/40 font-mono">{v.sku}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-white">{v.quantity} in stock</p>
                          <p className={cn(
                            "text-[10px] font-bold uppercase",
                            v.quantity <= v.safetyStock ? "text-rose-400" : "text-emerald-400"
                          )}>
                            {v.quantity <= v.safetyStock ? "Low Stock" : "Healthy"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        className="max-w-4xl"
      >
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Input 
              label="Product Name" 
              value={formData.name} 
              onChange={e => setFormData({ ...formData, name: e.target.value })} 
              placeholder="e.g. CyberRunner X2"
            />
            <Input 
              label="Category" 
              type="select"
              value={formData.category} 
              onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
            >
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
              <option value="Unisex">Unisex</option>
            </Input>
            <Input 
              label="Style Code" 
              value={formData.styleCode} 
              onChange={e => setFormData({ ...formData, styleCode: e.target.value })} 
              placeholder="AK-CRX2"
            />
            <Input 
              label="Base Price (INR)" 
              type="number"
              value={formData.basePrice} 
              onChange={e => setFormData({ ...formData, basePrice: Number(e.target.value) })} 
            />
            <Input 
              label="Cost Price (INR)" 
              type="number"
              value={formData.costPrice} 
              onChange={e => setFormData({ ...formData, costPrice: Number(e.target.value) })} 
            />
            <Input 
              label="GST Rate (%)" 
              type="number"
              value={formData.gstRate} 
              onChange={e => setFormData({ ...formData, gstRate: Number(e.target.value) })} 
            />
          </div>

          <Input 
            label="Description" 
            type="textarea"
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })} 
            placeholder="Describe the product features..."
          />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <Layers className="h-5 w-5 text-electric-purple" />
                Variants Matrix
              </h3>
              <Button variant="outline" size="sm" onClick={addVariant}>
                <Plus className="mr-2 h-4 w-4" /> Add Variant
              </Button>
            </div>
            
            <div className="space-y-3">
              {formData.variants?.map((variant, index) => (
                <div key={index} className="grid grid-cols-2 gap-3 rounded-2xl bg-white/5 p-4 md:grid-cols-5">
                  <Input 
                    label="Color" 
                    value={variant.color} 
                    onChange={e => {
                      const newVariants = [...(formData.variants || [])];
                      newVariants[index].color = e.target.value;
                      setFormData({ ...formData, variants: newVariants });
                    }}
                  />
                  <Input 
                    label="Size" 
                    type="number"
                    value={variant.size} 
                    onChange={e => {
                      const newVariants = [...(formData.variants || [])];
                      newVariants[index].size = Number(e.target.value);
                      setFormData({ ...formData, variants: newVariants });
                    }}
                  />
                  <Input 
                    label="Stock" 
                    type="number"
                    value={variant.quantity} 
                    onChange={e => {
                      const newVariants = [...(formData.variants || [])];
                      newVariants[index].quantity = Number(e.target.value);
                      setFormData({ ...formData, variants: newVariants });
                    }}
                  />
                  <Input 
                    label="Min Stock" 
                    type="number"
                    value={variant.safetyStock} 
                    onChange={e => {
                      const newVariants = [...(formData.variants || [])];
                      newVariants[index].safetyStock = Number(e.target.value);
                      setFormData({ ...formData, variants: newVariants });
                    }}
                  />
                  <div className="flex items-end pb-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-rose-400"
                      onClick={() => {
                        const newVariants = formData.variants?.filter((_, i) => i !== index);
                        setFormData({ ...formData, variants: newVariants });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="neon-purple" onClick={handleSave}>Save Product</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
