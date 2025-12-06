import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MenuItem } from "@prisma/client";
import { createOrder, CreateOrderRequest, OrderResponse } from "@/lib/api/orders";

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

interface CartStore {
  items: CartItem[];
  tableId?: string;
  restaurantId?: string;
  userId?: string;
  guestCartId?: string;
  isLoading: boolean;
  error: string | null;
  lastSynced?: number;
  addItem: (menuItem: MenuItem, quantity?: number, specialInstructions?: string) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateSpecialInstructions: (menuItemId: string, instructions: string) => void;
  clearCart: () => void;
  setTable: (tableId: string, restaurantId: string) => void;
  setUserId: (userId: string) => void;
  migrateGuestCart: (userId: string) => void;
  syncCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  checkout: (userId?: string) => Promise<OrderResponse>;
}

// Custom storage with localStorage fallback
const storage = {
  getItem: (name: string): string | null => {
    try {
      if (typeof window === "undefined") return null;
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      if (typeof window === "undefined") return;
      localStorage.setItem(name, value);
      // Track last interaction for sync conflict resolution
      localStorage.setItem("cart-last-interaction", Date.now().toString());
    } catch {
      // Storage quota exceeded or disabled
    }
  },
  removeItem: (name: string): void => {
    try {
      if (typeof window === "undefined") return;
      localStorage.removeItem(name);
    } catch {
      // Ignore errors
    }
  },
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      tableId: undefined,
      restaurantId: undefined,
      userId: undefined,
      guestCartId: undefined,
      isLoading: false,
      error: null,
      lastSynced: undefined,

      addItem: (menuItem, quantity = 1, specialInstructions) => {
        set((state) => {
          const existingItemIndex = state.items.findIndex(
            (item) => item.menuItem.id === menuItem.id
          );

          if (existingItemIndex >= 0) {
            // Update existing item
            const updatedItems = [...state.items];
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity: updatedItems[existingItemIndex].quantity + quantity,
              specialInstructions:
                specialInstructions ||
                updatedItems[existingItemIndex].specialInstructions,
            };
            return { items: updatedItems };
          } else {
            // Add new item
            return {
              items: [
                ...state.items,
                {
                  menuItem,
                  quantity,
                  specialInstructions,
                },
              ],
            };
          }
        });
      },

      removeItem: (menuItemId) => {
        set((state) => ({
          items: state.items.filter(
            (item) => item.menuItem.id !== menuItemId
          ),
        }));
      },

      updateQuantity: (menuItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(menuItemId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.menuItem.id === menuItemId
              ? { ...item, quantity }
              : item
          ),
        }));
      },

      updateSpecialInstructions: (menuItemId, instructions) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.menuItem.id === menuItemId
              ? { ...item, specialInstructions: instructions }
              : item
          ),
        }));
      },

      clearCart: () => {
        set({ items: [], tableId: undefined, restaurantId: undefined });
        // Emit cart cleared event for sync
        if (typeof window !== "undefined") {
          localStorage.setItem("cart-last-interaction", Date.now().toString());
        }
      },

      setTable: (tableId, restaurantId) => {
        set({ tableId, restaurantId });
      },

      setUserId: (userId) => {
        const state = get();
        // Migrate guest cart when user logs in
        if (!state.userId && userId && state.items.length > 0) {
          get().migrateGuestCart(userId);
        }
        set({ userId });
      },

      migrateGuestCart: (userId) => {
        const state = get();
        // Store guest cart ID for reference
        const guestCartId = state.guestCartId || `guest-${Date.now()}`;
        
        // Merge guest cart with user cart if needed
        // For now, keep guest cart items
        set({ 
          userId,
          guestCartId,
          lastSynced: Date.now(),
        });

        // Sync cart via API (client-side safe)
        if (typeof window !== "undefined" && userId) {
          import("@/lib/services/cart-sync-client").then(({ syncCartViaAPI }) => {
            syncCartViaAPI(userId, {
              items: state.items,
              tableId: state.tableId,
              restaurantId: state.restaurantId,
            }).catch(() => {
              // Silently fail - sync is optional
            });
          });
        }
      },

      syncCart: () => {
        const state = get();
        if (!state.userId) return;

        set({ lastSynced: Date.now() });

        // Sync cart via API (client-side safe)
        if (typeof window !== "undefined" && state.userId) {
          import("@/lib/services/cart-sync-client").then(({ syncCartViaAPI }) => {
            syncCartViaAPI(state.userId!, {
              items: state.items,
              tableId: state.tableId,
              restaurantId: state.restaurantId,
            }).catch(() => {
              // Silently fail - sync is optional
            });
          });
        }
      },

      getTotal: () => {
        return get().items.reduce(
          (total, item) => total + item.menuItem.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      checkout: async (userId?: string) => {
        const state = get();
        
        if (state.items.length === 0) {
          throw new Error("Cart is empty");
        }

        if (!state.restaurantId) {
          throw new Error("Restaurant ID is required");
        }

        set({ isLoading: true, error: null });

        try {
          const orderData: CreateOrderRequest = {
            restaurantId: state.restaurantId,
            tableId: state.tableId,
            userId,
            items: state.items.map((item) => ({
              menuItemId: item.menuItem.id,
              quantity: item.quantity,
              specialInstructions: item.specialInstructions,
            })),
          };

          const order = await createOrder(orderData);
          
          // Clear cart after successful order
          set({ items: [], isLoading: false, error: null });
          
          return order;
        } catch (error: any) {
          const errorMessage = error.message || "Failed to create order";
          set({ isLoading: false, error: errorMessage });
          throw error;
        }
      },
    }),
    {
      name: "smart-dining-cart",
      storage: createJSONStorage(() => storage),
      partialize: (state) => ({
        items: state.items,
        tableId: state.tableId,
        restaurantId: state.restaurantId,
        userId: state.userId,
        guestCartId: state.guestCartId,
        lastSynced: state.lastSynced,
      }),
    }
  )
);

