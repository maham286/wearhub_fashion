import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { calcTotals } from "../data/store";

const CartContext = createContext(null);
const MAX_QTY = 10;
const keyOf = (id, size, color) => `${id}|${size}|${color}`;

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wearhub_cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("wearhub_cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (product, size, color, quantity = 1) => {
    const key = keyOf(product.id, size, color);
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i
        );
      }
      return [
        ...prev,
        { key, id: product.id, name: product.name, image: product.image, size, color, price: product.price, quantity },
      ];
    });
  };

  const updateQuantity = (key, quantity) =>
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i))
    );

  const removeFromCart = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const clearCart = () => setItems([]);

  const totals = useMemo(
    () => ({ count: items.reduce((s, i) => s + i.quantity, 0), ...calcTotals(items) }),
    [items]
  );

  return (
    <CartContext.Provider value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, totals }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
