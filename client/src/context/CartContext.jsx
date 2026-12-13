import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("wearhub_cart");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("wearhub_cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (product, variant, quantity = 1) => {
    if (!variant || variant.stock <= 0) return;

    const unitPrice = Number(product.discount_price ?? product.price);

    setItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.product_id === product.id && item.variant_id === variant.id
      );

      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(variant.stock, next[idx].quantity + quantity),
        };
        return next;
      }

      return [
        ...prev,
        {
          product_id: product.id,
          variant_id: variant.id,
          title: product.title,
          image_url: product.image_url || "",
          size: variant.size,
          color: variant.color,
          max_stock: Number(variant.stock),
          unit_price: unitPrice,
          quantity: Math.min(Number(variant.stock), quantity),
        },
      ];
    });
  };

  const updateQuantity = (productId, variantId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product_id === productId && item.variant_id === variantId
          ? { ...item, quantity: Math.min(item.max_stock, quantity) }
          : item
      )
    );
  };

  const removeFromCart = (productId, variantId) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.product_id === productId && item.variant_id === variantId)
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem("wearhub_cart");
  };

  const totals = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    return { count, subtotal };
  }, [items]);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, totals }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);