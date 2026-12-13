import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("wearhub_cart");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("wearhub_cart", JSON.stringify(items));
  }, [items]);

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
      }

      return [
        ...prev,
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

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, totals }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);