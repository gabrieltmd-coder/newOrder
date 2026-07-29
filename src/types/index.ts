export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  available: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export type OrderStatus = 'pendente' | 'preparando' | 'pronto' | 'entregue';

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id?: string;
  items: OrderItem[];
  total: number;
  customerName: string;
  status: OrderStatus;
  createdAt?: unknown;
}

export type RootStackParamList = {
  Menu: undefined;
  Cart: undefined;
  OrderStatus: { orderId: string; total: number; customerName: string };
  AdminLogin: undefined;
  AdminOrders: undefined;
  AdminMenu: undefined;
  AdminMenuForm: { item?: MenuItem };
};
