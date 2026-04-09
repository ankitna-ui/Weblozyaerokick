import Dexie, { type Table } from 'dexie';
import { 
  Product, 
  RawMaterial, 
  ProductionOrder, 
  Order, 
  InventoryTransaction, 
  Customer, 
  Supplier, 
  Warehouse,
  WarehouseStock
} from './types';

export class AerokickDB extends Dexie {
  products!: Table<Product>;
  rawMaterials!: Table<RawMaterial>;
  productionOrders!: Table<ProductionOrder>;
  orders!: Table<Order>;
  transactions!: Table<InventoryTransaction>;
  customers!: Table<Customer>;
  suppliers!: Table<Supplier>;
  warehouses!: Table<Warehouse>;
  warehouseStock!: Table<WarehouseStock>;

  constructor() {
    super('AerokickERP');
    this.version(1).stores({
      products: '++id, name, category, styleCode',
      rawMaterials: '++id, name, supplierName',
      productionOrders: '++id, productId, status',
      orders: '++id, orderNumber, customerEmail, status',
      transactions: '++id, sku, date, referenceId',
      customers: '++id, email, phone',
      suppliers: '++id, name',
      warehouses: '++id, name',
      warehouseStock: '++id, [warehouseId+sku], sku'
    });
  }
}

export const db = new AerokickDB();

export async function seedDatabase() {
  const productCount = await db.products.count();
  if (productCount > 0) return;

  // Seed Raw Materials
  const materials = [
    { id: '1', name: 'Premium Leather Black', unit: 'sq ft', currentStock: 500, reorderLevel: 100, unitCost: 150, supplierName: 'Global Skins', leadTimeDays: 5 },
    { id: '2', name: 'Rubber Sole Unit', unit: 'piece', currentStock: 200, reorderLevel: 50, unitCost: 300, supplierName: 'SoleTech', leadTimeDays: 7 },
    { id: '3', name: 'Neon Laces', unit: 'pair', currentStock: 1000, reorderLevel: 200, unitCost: 20, supplierName: 'LaceWorld', leadTimeDays: 3 },
    { id: '4', name: 'Breathable Mesh', unit: 'meter', currentStock: 300, reorderLevel: 50, unitCost: 80, supplierName: 'TexFab', leadTimeDays: 4 },
    { id: '5', name: 'Memory Foam Insole', unit: 'piece', currentStock: 400, reorderLevel: 80, unitCost: 50, supplierName: 'ComfortPlus', leadTimeDays: 6 },
    { id: '6', name: 'Carbon Fiber Plate', unit: 'piece', currentStock: 50, reorderLevel: 20, unitCost: 1200, supplierName: 'AeroComposites', leadTimeDays: 14 },
    { id: '7', name: 'Recycled Polyester Fabric', unit: 'meter', currentStock: 600, reorderLevel: 150, unitCost: 45, supplierName: 'EcoTextiles', leadTimeDays: 5 },
    { id: '8', name: 'Glow-in-the-dark Pigment', unit: 'kg', currentStock: 10, reorderLevel: 2, unitCost: 2500, supplierName: 'LumeChem', leadTimeDays: 10 },
    { id: '9', name: 'Suede Fabric Blue', unit: 'sq ft', currentStock: 120, reorderLevel: 40, unitCost: 180, supplierName: 'SoftTouch', leadTimeDays: 8 },
    { id: '10', name: 'TPU Heel Counter', unit: 'piece', currentStock: 150, reorderLevel: 50, unitCost: 65, supplierName: 'MoldMaster', leadTimeDays: 12 },
  ];
  await db.rawMaterials.bulkAdd(materials as any);

  // Seed Products
  const products: Product[] = [
    {
      id: '1',
      name: 'CyberRunner X1',
      category: 'Unisex',
      styleCode: 'AK-CRX1',
      basePrice: 4500,
      costPrice: 2200,
      gstRate: 18,
      hsnCode: '6404',
      description: 'Futuristic running shoes with neon accents and reactive cushioning.',
      brand: 'Aerokick',
      season: 'Summer',
      launchDate: '2025-01-01',
      variants: [
        { sku: 'AK-CRX1-BLK-08', color: 'Neon Black', size: 8, quantity: 25, safetyStock: 10, weight: 450, imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400&h=400' },
        { sku: 'AK-CRX1-BLK-09', color: 'Neon Black', size: 9, quantity: 30, safetyStock: 10, weight: 460, imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400&h=400' },
        { sku: 'AK-CRX1-CYN-10', color: 'Electric Cyan', size: 10, quantity: 15, safetyStock: 5, weight: 470, imageUrl: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&q=80&w=400&h=400' },
      ],
      bom: [
        { materialId: '1', name: 'Premium Leather Black', quantity: 2, unit: 'sq ft', unitCost: 150 },
        { materialId: '2', name: 'Rubber Sole Unit', quantity: 1, unit: 'piece', unitCost: 300 },
      ]
    },
    {
      id: '2',
      name: 'Neon Velocity',
      category: 'Men',
      styleCode: 'AK-NV01',
      basePrice: 5200,
      costPrice: 2600,
      gstRate: 18,
      hsnCode: '6404',
      description: 'High-speed performance sneakers for urban explorers.',
      brand: 'Aerokick',
      season: 'Summer',
      launchDate: '2025-02-15',
      variants: [
        { sku: 'AK-NV01-ORG-08', color: 'Vibrant Orange', size: 8, quantity: 12, safetyStock: 5, weight: 420, imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=400&h=400' },
        { sku: 'AK-NV01-ORG-10', color: 'Vibrant Orange', size: 10, quantity: 8, safetyStock: 5, weight: 440, imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=400&h=400' },
      ],
      bom: [
        { materialId: '4', name: 'Breathable Mesh', quantity: 1.5, unit: 'meter', unitCost: 80 },
        { materialId: '2', name: 'Rubber Sole Unit', quantity: 1, unit: 'piece', unitCost: 300 },
      ]
    },
    {
      id: '3',
      name: 'EcoGlide Pro',
      category: 'Women',
      styleCode: 'AK-EG01',
      basePrice: 3800,
      costPrice: 1800,
      gstRate: 18,
      hsnCode: '6404',
      description: 'Sustainable everyday sneakers made from recycled materials.',
      brand: 'Aerokick',
      season: 'Spring',
      launchDate: '2025-03-10',
      variants: [
        { sku: 'AK-EG01-GRN-06', color: 'Eco Green', size: 6, quantity: 45, safetyStock: 15, weight: 380, imageUrl: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&q=80&w=400&h=400' },
        { sku: 'AK-EG01-GRN-07', color: 'Eco Green', size: 7, quantity: 50, safetyStock: 15, weight: 390, imageUrl: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&q=80&w=400&h=400' },
      ],
      bom: [
        { materialId: '7', name: 'Recycled Polyester Fabric', quantity: 1.2, unit: 'meter', unitCost: 45 },
        { materialId: '5', name: 'Memory Foam Insole', quantity: 1, unit: 'piece', unitCost: 50 },
      ]
    },
    {
      id: '4',
      name: 'AeroBlast Elite',
      category: 'Men',
      styleCode: 'AK-AB01',
      basePrice: 12500,
      costPrice: 6500,
      gstRate: 18,
      hsnCode: '6404',
      description: 'Elite marathon shoes with carbon fiber plate technology.',
      brand: 'Aerokick',
      season: 'Autumn',
      launchDate: '2025-04-01',
      variants: [
        { sku: 'AK-AB01-WHT-09', color: 'Sonic White', size: 9, quantity: 5, safetyStock: 2, weight: 190, imageUrl: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&q=80&w=400&h=400' },
      ],
      bom: [
        { materialId: '6', name: 'Carbon Fiber Plate', quantity: 1, unit: 'piece', unitCost: 1200 },
        { materialId: '4', name: 'Breathable Mesh', quantity: 1, unit: 'meter', unitCost: 80 },
      ]
    },
    {
      id: '5',
      name: 'Midnight Stealth',
      category: 'Men',
      styleCode: 'AK-MS01',
      basePrice: 4800,
      costPrice: 2100,
      gstRate: 18,
      hsnCode: '6404',
      description: 'Triple black stealth sneakers with reflective details.',
      brand: 'Aerokick',
      season: 'Winter',
      launchDate: '2025-05-10',
      variants: [
        { sku: 'AK-MS01-BLK-08', color: 'Matte Black', size: 8, quantity: 40, safetyStock: 10, weight: 430, imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=400&h=400' },
        { sku: 'AK-MS01-BLK-10', color: 'Matte Black', size: 10, quantity: 35, safetyStock: 10, weight: 450, imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=400&h=400' },
      ],
      bom: [
        { materialId: '1', name: 'Premium Leather Black', quantity: 2.2, unit: 'sq ft', unitCost: 150 },
        { materialId: '2', name: 'Rubber Sole Unit', quantity: 1, unit: 'piece', unitCost: 300 },
      ]
    },
    {
      id: '6',
      name: 'SkyWalker Pro',
      category: 'Kids',
      styleCode: 'AK-SW01',
      basePrice: 2900,
      costPrice: 1200,
      gstRate: 18,
      hsnCode: '6404',
      description: 'Lightweight and durable sneakers for active kids.',
      brand: 'Aerokick',
      season: 'Summer',
      launchDate: '2025-06-01',
      variants: [
        { sku: 'AK-SW01-BLU-04', color: 'Sky Blue', size: 4, quantity: 60, safetyStock: 20, weight: 250, imageUrl: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&q=80&w=400&h=400' },
      ],
      bom: [
        { materialId: '4', name: 'Breathable Mesh', quantity: 0.8, unit: 'meter', unitCost: 80 },
        { materialId: '2', name: 'Rubber Sole Unit', quantity: 1, unit: 'piece', unitCost: 300 },
      ]
    }
  ];
  await db.products.bulkAdd(products);

  // Seed Customers
  const customers = [
    { id: '1', name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210', address: '123, Marine Drive, Mumbai, Maharashtra', totalOrders: 2, totalSpent: 9500, lastOrderDate: '2025-03-20' },
    { id: '2', name: 'Priya Patel', email: 'priya@example.com', phone: '9123456789', address: '45, Satellite Road, Ahmedabad, Gujarat', totalOrders: 1, totalSpent: 4500, lastOrderDate: '2025-03-25' },
    { id: '3', name: 'Amit Verma', email: 'amit.v@example.com', phone: '9888776655', address: 'Sector 15, Gurgaon, Haryana', totalOrders: 5, totalSpent: 28000, lastOrderDate: '2025-04-02' },
    { id: '4', name: 'Sneha Reddy', email: 'sneha.r@example.com', phone: '9777665544', address: 'Jubilee Hills, Hyderabad, Telangana', totalOrders: 0, totalSpent: 0, lastOrderDate: null },
    { id: '5', name: 'Vikram Singh', email: 'vikram.s@example.com', phone: '9666554433', address: 'Civil Lines, Jaipur, Rajasthan', totalOrders: 3, totalSpent: 15600, lastOrderDate: '2025-03-28' },
    { id: '6', name: 'Ananya Gupta', email: 'ananya.g@example.com', phone: '9555443322', address: 'Salt Lake, Kolkata, West Bengal', totalOrders: 1, totalSpent: 3800, lastOrderDate: '2025-04-05' },
  ];
  await db.customers.bulkAdd(customers as any);

  // Seed Warehouses
  const warehouses = [
    { id: '1', name: 'Mumbai Factory', location: 'Andheri East, Mumbai' },
    { id: '2', name: 'Delhi Warehouse', location: 'Okhla, Delhi' },
    { id: '3', name: 'Bangalore Hub', location: 'Whitefield, Bangalore' },
  ];
  await db.warehouses.bulkAdd(warehouses as any);

  // Seed Orders
  const orders: Order[] = [];
  
  for (let i = 1; i <= 50; i++) {
    const custIdx = i % customers.length;
    const prodIdx = i % products.length;
    const status = i % 5 === 0 ? 'Delivered' : i % 5 === 1 ? 'Shipped' : i % 5 === 2 ? 'Pending' : i % 5 === 3 ? 'In Production' : 'Cancelled';
    const type = i % 4 === 0 ? 'Wholesale' : 'Retail';
    const qty = type === 'Wholesale' ? 10 + (i % 10) : 1 + (i % 3);
    const price = products[prodIdx].basePrice;
    const total = qty * price;

    orders.push({
      id: i.toString(),
      orderNumber: `ORD-2025-${i.toString().padStart(3, '0')}`,
      orderDate: `2025-03-${(i % 28 + 1).toString().padStart(2, '0')}`,
      customerName: customers[custIdx].name,
      customerEmail: customers[custIdx].email,
      customerPhone: customers[custIdx].phone,
      orderType: type,
      status: status,
      paymentStatus: i % 3 === 0 ? 'Paid' : i % 3 === 1 ? 'Partial' : 'Unpaid',
      paymentMethod: i % 2 === 0 ? 'UPI' : 'Card',
      shippingAddress: customers[custIdx].address,
      totalAmount: total,
      discountAmount: type === 'Wholesale' ? total * 0.1 : 0,
      taxAmount: total * 0.18,
      items: [{
        sku: products[prodIdx].variants[0].sku,
        productName: products[prodIdx].name,
        variantInfo: `${products[prodIdx].variants[0].color} / ${products[prodIdx].variants[0].size}`,
        quantity: qty,
        unitPrice: price,
        total: total
      }]
    });
  }
  await db.orders.bulkAdd(orders);

  // Seed Production Orders
  const productionOrders: ProductionOrder[] = [
    { id: '1', productId: '1', productName: 'CyberRunner X1', quantityOrdered: 100, deadline: '2025-04-15', status: 'In Progress', assignedMachine: 'Line A', startDate: '2025-03-20' },
    { id: '2', productId: '2', productName: 'Neon Velocity', quantityOrdered: 50, deadline: '2025-04-20', status: 'Planned', assignedMachine: 'Line B', startDate: '2025-03-25' },
    { id: '3', productId: '1', productName: 'CyberRunner X1', quantityOrdered: 80, deadline: '2025-04-10', status: 'Completed', assignedMachine: 'Line A', startDate: '2025-03-10', completionDate: '2025-03-18' },
    { id: '4', productId: '3', productName: 'EcoGlide Pro', quantityOrdered: 200, deadline: '2025-05-01', status: 'Planned', assignedMachine: 'Line C', startDate: '2025-04-05' },
    { id: '5', productId: '4', productName: 'AeroBlast Elite', quantityOrdered: 20, deadline: '2025-04-25', status: 'In Progress', assignedMachine: 'Line B', startDate: '2025-04-01' },
    { id: '6', productId: '5', productName: 'Midnight Stealth', quantityOrdered: 120, deadline: '2025-05-10', status: 'Planned', assignedMachine: 'Line A', startDate: '2025-04-15' },
    { id: '7', productId: '6', productName: 'SkyWalker Pro', quantityOrdered: 300, deadline: '2025-05-20', status: 'In Progress', assignedMachine: 'Line C', startDate: '2025-04-10' },
  ];
  await db.productionOrders.bulkAdd(productionOrders);

  // Seed Transactions
  const transactions: InventoryTransaction[] = [
    { id: '1', date: new Date().toISOString(), sku: 'AK-CRX1-BLK-08', quantityChange: -1, reason: 'Sales Order', referenceId: 'ORD-2025-001', user: 'Admin' },
    { id: '2', date: new Date().toISOString(), sku: 'AK-NV01-ORG-08', quantityChange: 50, reason: 'Production Completion', referenceId: 'PO-3', user: 'System' },
    { id: '3', date: new Date().toISOString(), sku: 'AK-EG01-GRN-06', quantityChange: 100, reason: 'Purchase Receipt', referenceId: 'PUR-101', user: 'Admin' },
    { id: '4', date: new Date().toISOString(), sku: 'AK-AB01-WHT-09', quantityChange: 10, reason: 'Stock Adjustment', referenceId: 'ADJ-001', user: 'Manager' },
  ];
  await db.transactions.bulkAdd(transactions);
}
