export interface Restaurant {
  id: string;
  name: string;
  ownerId: string;
  ownerEmail: string;
  slug: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  restaurantId: string;
  order: number;
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  isOnSale: boolean;
  isDishOfTheDay: boolean;
  categoryId: string;
  restaurantId: string;
  imageUrl?: string;
  available: boolean;
  createdAt: string;
}

export interface OrderItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  restaurantId: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  tableNumber: string;
  createdAt: string;
}
