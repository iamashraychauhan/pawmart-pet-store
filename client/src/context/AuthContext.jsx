import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('The Barking Lounge_user')) || null; } catch { return null; }
  });
  const [wishlist, setWishlist] = useState([]);

  const save = (user, token) => {
    setUser(user);
    localStorage.setItem('The Barking Lounge_user', JSON.stringify(user));
    localStorage.setItem('The Barking Lounge_token', token);
  };

  const login = async (email, password) => {
    const { user, token } = await api('/auth/login', { method: 'POST', body: { email, password } });
    save(user, token);
    return user;
  };

  const register = async (name, email, password) => {
    const { user, token } = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    save(user, token);
    return user;
  };

  const logout = useCallback(() => {
    setUser(null);
    setWishlist([]);
    localStorage.removeItem('The Barking Lounge_user');
    localStorage.removeItem('The Barking Lounge_token');
  }, []);

  // Validate the stored token on load and fetch the wishlist
  useEffect(() => {
    if (!user) return;
    api('/auth/me').catch(logout);
    api('/auth/wishlist').then((items) => setWishlist(items.map((p) => p._id))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const toggleWishlist = async (productId) => {
    const { wishlist, added } = await api(`/auth/wishlist/${productId}`, { method: 'POST' });
    setWishlist(wishlist.map(String));
    return added;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, wishlist, toggleWishlist }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
