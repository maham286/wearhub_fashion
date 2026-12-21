import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { clearWishlist, getWishlist, saveWishlist } from "../data/store";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const owner = user ? String(user.id) : "guest";
  const [version, setVersion] = useState(0);
  const ids = useMemo(() => getWishlist(owner), [owner, version]);

  // when someone signs in, fold their guest wishlist into their own
  useEffect(() => {
    if (owner === "guest") return;
    const guest = getWishlist("guest");
    if (!guest.length) return;
    saveWishlist(owner, [...new Set([...getWishlist(owner), ...guest])]);
    clearWishlist("guest");
    setVersion((v) => v + 1);
  }, [owner]);

  const toggle = (id) => {
    const cur = getWishlist(owner);
    saveWishlist(owner, cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
    setVersion((v) => v + 1);
  };

  return (
    <WishlistContext.Provider value={{ ids, has: (id) => ids.includes(id), toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
