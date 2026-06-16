import { create } from "zustand";

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  requiredQuantityForDiscount?: number;
  discountAmount?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addToCart: (product: Product) => {
    const { items } = get();
    const existingIndex = items.findIndex(
      (item) => item.product.id === product.id
    );

    if (existingIndex >= 0) {
      const updated = [...items];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + 1,
      };
      set({ items: updated });
    } else {
      set({ items: [...items, { product, quantity: 1 }] });
    }
  },

  removeFromCart: (productId: string) => {
    set({ items: get().items.filter((item) => item.product.id !== productId) });
  },

  updateQuantity: (productId: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set({
      items: get().items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      ),
    });
  },

  clearCart: () => set({ items: [] }),

  getTotal: () => {
    const { items } = get();
    let total = 0;

    for (const item of items) {
      let subtotal = item.product.price * item.quantity;

      if (
        item.product.requiredQuantityForDiscount !== undefined &&
        item.product.discountAmount !== undefined &&
        item.quantity >= item.product.requiredQuantityForDiscount
      ) {
        subtotal -= item.product.discountAmount;
      }

      total += subtotal;
    }

    return total;
  },
}));
