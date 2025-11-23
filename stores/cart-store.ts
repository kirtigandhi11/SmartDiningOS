import { create } from "zustand";
import { persist } from "zustand/middleware";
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
  isLoading: boolean;
  error: string | null;
  addItem: (menuItem: MenuItem, quantity?: number, specialInstructions?: string) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateSpecialInstructions: (menuItemId: string, instructions: string) => void;
  clearCart: () => void;
  setTable: (tableId: string, restaurantId: string) => void;
  getTotal: () => number;
  getItemCount: () => number;
  checkout: (userId?: string) => Promise<OrderResponse>;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      tableId: undefined,
      restaurantId: undefined,
      isLoading: false,
      error: null,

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
      },

      setTable: (tableId, restaurantId) => {
        set({ tableId, restaurantId });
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
    }
  )
);

