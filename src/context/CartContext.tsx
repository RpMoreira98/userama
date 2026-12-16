import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product, ProductColor } from '../types/ecommerce.ts';

const STORAGE_KEY = 'userama_cart_v1';

export interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (
    product: Product,
    size: string,
    color: ProductColor,
    quantity?: number
  ) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  removeItem: (itemKey: string) => void;
  clearCart: () => void;
  dismissToast: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

function loadPersistedCart(): CartItem[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [];
    }
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as CartItem).key === 'string' &&
        typeof (entry as CartItem).productId === 'string' &&
        typeof (entry as CartItem).name === 'string' &&
        typeof (entry as CartItem).price === 'number' &&
        typeof (entry as CartItem).quantity === 'number'
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadPersistedCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Silencia erro de cota em navegação privada
    }
  }, [items]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  const addItem = useCallback(
    (
      product: Product,
      size: string,
      color: ProductColor,
      quantity = 1
    ) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      const key = `${product.id}__${size}__${color.name}`;

      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + safeQty }
              : item
          );
        }

        const newItem: CartItem = {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.images[0] ?? '',
          size,
          color,
          quantity: safeQty,
          categoryLabel: product.categoryLabel,
        };

        return [...prev, newItem];
      });

      setToastMessage(`${product.name} (${size}) adicionado ao carrinho.`);
    },
    []
  );

  const updateQuantity = useCallback((itemKey: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== itemKey));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === itemKey
          ? { ...item, quantity: Math.floor(quantity) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((itemKey: string) => {
    setItems((prev) => prev.filter((item) => item.key !== itemKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      toastMessage,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      dismissToast,
    }),
    [
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      toastMessage,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      dismissToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
