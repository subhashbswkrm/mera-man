import { create } from 'zustand';
import { WishlistItem } from '@workspace/api-client-react';

interface WishlistState {
  items: WishlistItem[];
  setItems: (items: WishlistItem[]) => void;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  setItems: (items) => set({ items }),
  isInWishlist: (productId) => get().items.some(item => item.productId === productId),
}));
