import { createContext, useContext, useEffect, useState } from 'react';
import { flyToCart } from '../fly.js';

const CartContext = createContext(null);

export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_FEE = 79;

// Tiny global toast so any component can show a message
let toastListener = () => {};
export const toast = (msg) => toastListener(msg);
export const onToast = (fn) => { toastListener = fn; };

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('The Barking Lounge_cart')) || []; } catch { return []; }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('The Barking Lounge_cart', JSON.stringify(items));
  }, [items]);

  // fromEl: the product image element, used for the fly-to-cart animation
  const add = (product, qty = 1, fromEl) => {
    setItems((prev) => {
      const found = prev.find((i) => i._id === product._id);
      if (found) {
        return prev.map((i) =>
          i._id === product._id ? { ...i, qty: Math.min(i.qty + qty, product.stock) } : i
        );
      }
      const { _id, name, slug, price, mrp, image, petType, stock } = product;
      return [...prev, { _id, name, slug, price, mrp, image, petType, stock, qty: Math.min(qty, stock) }];
    });
    flyToCart(fromEl);
    toast(`Added to cart: ${product.name}`);
  };

  const setQty = (id, qty) =>
    qty < 1
      ? remove(id)
      : setItems((prev) => prev.map((i) => (i._id === id ? { ...i, qty: Math.min(qty, i.stock) } : i)));

  const remove = (id) => setItems((prev) => prev.filter((i) => i._id !== id));
  const clear = () => setItems([]);
  const qtyOf = (id) => items.find((i) => i._id === id)?.qty || 0;

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  return (
    <CartContext.Provider
      value={{ items, add, setQty, remove, clear, qtyOf, count, subtotal, shipping, total, drawerOpen, setDrawerOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
