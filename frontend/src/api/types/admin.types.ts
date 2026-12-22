export interface Product {
  id: number;
  name: string;
  description: string;
  price: number | string; // Postgres decimals arrive as strings
  stock: number;
  categoryId?: number;
  category?: Category;
  imageUrl?: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDTO {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
}

export interface UpdateProductDTO extends Partial<CreateProductDTO> {}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'canceled';

// Mirrors ORDER_STATUS_TRANSITIONS in backend/src/orders/dto/update-order.dto.ts
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'canceled'],
  confirmed: ['shipped', 'canceled'],
  shipped: ['delivered'],
  delivered: [],
  canceled: [],
};

export interface Order {
  id: number;
  totalAmount: number;
  status: OrderStatus;
  user?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  orderDate?: string;
  createdAt?: string;
  updatedAt?: string;
  orderItems: OrderItem[];
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product: {
    id: number;
    name: string;
    price: number;
    images?: string[];
    size?: string;
  };
}


export interface UpdateOrderDto {
  status: OrderStatus;
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  mobile: string;
  role: 'admin' | 'user';
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  id: number;
  userId: number;
  productId: number;
  rating: number;
  comment: string;
  user?: User;
  product?: Product;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  statusCode: number;
}