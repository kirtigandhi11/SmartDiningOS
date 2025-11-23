export type UserRole = "CUSTOMER" | "STAFF" | "KITCHEN" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "REFUNDED";

export type PaymentMethod =
  | "CASH"
  | "CARD"
  | "UPI"
  | "RAZORPAY"
  | "STRIPE"
  | "GOOGLE_PAY"
  | "PHONE_PAY"
  | "PAYTM";

export interface User {
  id: string;
  email?: string;
  phoneNumber?: string;
  name?: string;
  role: UserRole;
  emailVerified?: Date;
  phoneVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  settings?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category: string;
  available: boolean;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  tableId?: string;
  userId?: string;
  restaurantId: string;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  specialInstructions?: string;
  menuItem?: MenuItem;
}

export interface Table {
  id: string;
  number: number;
  qrCode: string;
  restaurantId: string;
  capacity: number;
  status: "available" | "occupied" | "reserved";
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  transactionId?: string;
  gatewayResponse?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

