export type Category = 'Men' | 'Women' | 'Kids' | 'Unisex';
export type OrderStatus = 'Pending' | 'Confirmed' | 'In Production' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Unpaid' | 'Partial' | 'Paid';
export type ProductionStatus = 'Planned' | 'In Progress' | 'Completed' | 'Cancelled';

export interface BOMItem {
  materialId: string;
  name: string;
  quantity: number;
  unit: string;
  unitCost: number;
}

export interface ProductVariant {
  sku: string;
  color: string;
  size: number;
  quantity: number;
  safetyStock: number;
  weight: number;
  imageUrl: string;
}

export interface Product {
  id?: string;
  name: string;
  category: Category;
  styleCode: string;
  basePrice: number;
  costPrice: number;
  gstRate: number;
  hsnCode: string;
  description: string;
  brand: string;
  season: string;
  launchDate: string;
  variants: ProductVariant[];
  bom: BOMItem[];
}

export interface RawMaterial {
  id?: string;
  name: string;
  unit: string;
  currentStock: number;
  reorderLevel: number;
  unitCost: number;
  supplierName: string;
  leadTimeDays: number;
}

export interface ProductionOrder {
  id?: string;
  productId: string;
  productName: string;
  quantityOrdered: number;
  deadline: string;
  status: ProductionStatus;
  assignedMachine: string;
  startDate: string;
  completionDate?: string;
}

export interface OrderItem {
  sku: string;
  productName: string;
  variantInfo: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Order {
  id?: string;
  orderNumber: string;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: 'Retail' | 'Wholesale';
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: 'COD' | 'Card' | 'UPI';
  shippingAddress: string;
  totalAmount: number;
  discountAmount: number;
  taxAmount: number;
  items: OrderItem[];
}

export interface InventoryTransaction {
  id?: string;
  date: string;
  sku: string;
  quantityChange: number;
  reason: string;
  referenceId: string;
  user: string;
}

export interface Customer {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
}

export interface Supplier {
  id?: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  materialSupplied: string[];
  leadTime: number;
  paymentTerms: string;
}

export interface Warehouse {
  id?: string;
  name: string;
  location: string;
}

export interface WarehouseStock {
  id?: string;
  warehouseId: string;
  sku: string;
  quantity: number;
}
