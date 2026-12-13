import { createContext, useContext, useEffect, useMemo, useState } from "react";
<<<<<<< HEAD
import api from "../api/axios";
import { useAuth } from "./AuthContext";
=======
import { calcTotals } from "../data/store";
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

const CartContext = createContext(null);
const MAX_QTY = 10;
const keyOf = (id, size, color) => `${id}|${size}|${color}`;

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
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

<<<<<<< HEAD
  // Logged-in user ke liye database cart load karna
  useEffect(() => {
    if (!isAuthenticated) return;

    api
      .get("/cart/index.php")
      .then(({ data }) => {
        if (Array.isArray(data?.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // Fallback: localStorage cart barkarar rahega
      });
  }, [isAuthenticated]);

  const addToCart = async (product, variant, quantity = 1) => {
    if (!variant || variant.stock <= 0) return;

    const unitPrice = Number(product.discount_price ?? product.price);
    const nextQty = Math.min(Number(variant.stock), Number(quantity || 1));

    setItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.product_id === product.id && item.variant_id === variant.id
      );

      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(Number(variant.stock), next[idx].quantity + nextQty),
        };
        return next;
=======
  const addToCart = (product, size, color, quantity = 1) => {
    const key = keyOf(product.id, size, color);
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i
        );
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
      }
      return [
        ...prev,
<<<<<<< HEAD
        {
          product_id: product.id,
          variant_id: variant.id,
          title: product.title || product.name,
          image_url: product.image_url || product.image || "",
          size: variant.size,
          color: variant.color,
          max_stock: Number(variant.stock),
          unit_price: unitPrice,
          quantity: nextQty,
        },
=======
        { key, id: product.id, name: product.name, image: product.image, size, color, price: product.price, quantity },
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
      ];
    });

    if (isAuthenticated) {
      try {
        await api.post("/cart/index.php", {
          product_id: product.id,
          variant_id: variant.id,
          qty: nextQty,
        });
      } catch (err) {
        console.error("Cart sync error:", err);
      }
    }
  };

<<<<<<< HEAD
  const updateQuantity = async (productId, variantId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(productId, variantId);
      return;
    }

    let clampedQty = quantity;
    setItems((prev) =>
      prev.map((item) => {
        if (item.product_id === productId && item.variant_id === variantId) {
          clampedQty = Math.min(Number(item.max_stock || quantity), Number(quantity));
          return { ...item, quantity: clampedQty };
        }
        return item;
      })
    );

    if (isAuthenticated) {
      try {
        await api.post("/cart/index.php", {
          product_id: productId,
          variant_id: variantId,
          qty: clampedQty,
          mode: "set",
        });
      } catch (err) {
        console.error("Cart update error:", err);
      }
    }
  };

  const removeFromCart = async (productId, variantId) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.product_id === productId && item.variant_id === variantId)
      )
    );

    if (isAuthenticated) {
      try {
        await api.delete("/cart/remove.php", {
          data: { product_id: productId, variant_id: variantId },
        });
      } catch (err) {
        console.error("Cart remove error:", err);
      }
    }
  };

  const clearCart = async () => {
    setItems([]);
    localStorage.removeItem("wearhub_cart");

    if (isAuthenticated) {
      try {
        await api.delete("/cart/remove.php", { data: { clear_all: true } });
      } catch (err) {
        console.error("Clear cart error:", err);
      }
    }
  };

  const totals = useMemo(() => {
    const count = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
      0
    );
    return { count, subtotal };
  }, [items]);
=======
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
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

  return (
    <CartContext.Provider value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, totals }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
