import { create } from 'zustand';
import { Cart } from '@workspace/api-client-react';

interface CartState {
  cart: Cart | null;
  setCart: (cart: Cart | null) => void;
  itemCount: number;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  setCart: (cart) => set({ cart, itemCount: cart?.itemCount || 0 }),
  itemCount: 0,
}));
