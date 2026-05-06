import { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USERS, INITIAL_HOUSES, INITIAL_ORDERS, INITIAL_MESSAGES } from '../data/mockData';

const AppContext = createContext();

// Simulated Google accounts for the Google sign-in picker
export const GOOGLE_ACCOUNTS = [
  { email: 'john.doe@gmail.com',    name: 'John Doe',    avatar: 'JD' },
  { email: 'sarah.smith@gmail.com', name: 'Sarah Smith', avatar: 'SS' },
  { email: 'mike.jones@gmail.com',  name: 'Mike Jones',  avatar: 'MJ' },
];

export function AppProvider({ children }) {
  // Force-clear stale data and always load fresh INITIAL_USERS on version mismatch
  const DATA_VERSION = 'v5';
  const isStale = localStorage.getItem('dh_version') !== DATA_VERSION;
  if (isStale) {
    ['dh_users','dh_houses','dh_orders','dh_messages','dh_user'].forEach(k => localStorage.removeItem(k));
    localStorage.setItem('dh_version', DATA_VERSION);
  }

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('dh_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState(() =>
    JSON.parse(localStorage.getItem('dh_users') || JSON.stringify(INITIAL_USERS))
  );
  const [houses, setHouses] = useState(() =>
    JSON.parse(localStorage.getItem('dh_houses') || JSON.stringify(INITIAL_HOUSES))
  );
  const [orders, setOrders] = useState(() =>
    JSON.parse(localStorage.getItem('dh_orders') || JSON.stringify(INITIAL_ORDERS))
  );
  const [messages, setMessages] = useState(() =>
    JSON.parse(localStorage.getItem('dh_messages') || JSON.stringify(INITIAL_MESSAGES))
  );

  // Pending OTP verifications: { [email]: code }
  const [pendingOTPs, setPendingOTPs] = useState({});

  useEffect(() => { localStorage.setItem('dh_users',    JSON.stringify(users));    }, [users]);
  useEffect(() => { localStorage.setItem('dh_houses',   JSON.stringify(houses));   }, [houses]);
  useEffect(() => { localStorage.setItem('dh_orders',   JSON.stringify(orders));   }, [orders]);
  useEffect(() => { localStorage.setItem('dh_messages', JSON.stringify(messages)); }, [messages]);
  useEffect(() => {
    if (currentUser) localStorage.setItem('dh_user', JSON.stringify(currentUser));
    else localStorage.removeItem('dh_user');
  }, [currentUser]);

  const ADMIN_EMAIL    = 'nishimwenyirimanzi5@gmail.com';
  const ADMIN_PASSWORD = '@nishimwe_1';

  const login = (email, password) => {
    // Always allow the hardcoded admin credentials regardless of localStorage state
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const adminUser = users.find(u => u.role === 'admin') || {
        id: 1,
        name: 'Nishimwe Nyirimanzi',
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        phone: '0782556715',
        role: 'admin',
        avatar: 'NN',
        avatarColor: '#dc2626',
        status: 'active',
        joined: '2024-01-01',
        bio: 'Platform Administrator',
      };
      setCurrentUser(adminUser);
      return { success: true, user: adminUser };
    }
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { error: 'Invalid email or password' };
    if (user.status === 'suspended') return { error: 'Your account has been suspended' };
    if (user.role === 'seller' && !user.adminGranted) {
      const expiry = user.planExpiry ? new Date(user.planExpiry) : null;
      if (!expiry || expiry < new Date()) return { error: 'seller_no_plan' };
    }
    setCurrentUser(user);
    return { success: true, user };
  };

  // Google login — finds or auto-creates a customer account
  const loginWithGoogle = (googleAccount) => {
    let user = users.find(u => u.email === googleAccount.email);
    if (user) {
      if (user.status === 'suspended') return { error: 'Your account has been suspended' };
      if (user.role === 'seller' && !user.adminGranted) {
        const expiry = user.planExpiry ? new Date(user.planExpiry) : null;
        if (!expiry || expiry < new Date()) return { error: 'seller_no_plan' };
      }
      setCurrentUser(user);
      return { success: true, user };
    }
    // Auto-register as customer
    const newUser = {
      ...googleAccount,
      id: Date.now(),
      role: 'customer',
      status: 'active',
      password: null,
      googleAuth: true,
      joined: new Date().toISOString().split('T')[0],
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { success: true, user: newUser };
  };

  const register = (data) => {
    if (users.find(u => u.email === data.email)) return { error: 'Email already registered' };
    const newUser = {
      ...data,
      id: Date.now(),
      avatar: data.name.slice(0, 2).toUpperCase(),
      status: 'active',
      joined: new Date().toISOString().split('T')[0],
    };
    setUsers(prev => [...prev, newUser]);
    return { success: true, user: newUser };
  };

  // Generate and store a 6-digit OTP for an email
  const generateOTP = (email) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setPendingOTPs(prev => ({ ...prev, [email]: code }));
    // In a real app this would send an email — here we return it for demo display
    return code;
  };

  // Verify OTP — returns true/false
  const verifyOTP = (email, code) => {
    return pendingOTPs[email] === code.trim();
  };

  const clearOTP = (email) => {
    setPendingOTPs(prev => { const n = { ...prev }; delete n[email]; return n; });
  };

  const logout = () => setCurrentUser(null);

  const updateUser = (id, updates) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    if (currentUser?.id === id) setCurrentUser(prev => ({ ...prev, ...updates }));
  };

  const deleteUser = (id) => setUsers(prev => prev.filter(u => u.id !== id));

  const addHouse = (house) => {
    const newHouse = { ...house, id: Date.now(), sellerId: currentUser.id, sellerName: currentUser.name, createdAt: new Date().toISOString().split('T')[0] };
    setHouses(prev => [...prev, newHouse]);
    return newHouse;
  };

  const updateHouse = (id, updates) => setHouses(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  const deleteHouse = (id) => setHouses(prev => prev.filter(h => h.id !== id));

  const addOrder = (order) => {
    const newOrder = { ...order, id: Date.now(), customerId: currentUser.id, customerName: currentUser.name, status: 'pending', createdAt: new Date().toISOString().split('T')[0] };
    setOrders(prev => [...prev, newOrder]);
    return newOrder;
  };

  const updateOrder = (id, updates) => setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));

  const sendMessage = (msg) => {
    const newMsg = { ...msg, id: Date.now(), from: currentUser.id, fromName: currentUser.name, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, newMsg]);
    return newMsg;
  };

  const activatePlan = (userId, plan) => {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + plan.duration);
    updateUser(userId, { plan: plan.id, planExpiry: expiry.toISOString().split('T')[0] });
  };

  // Admin grants free upload access to a seller (bypasses payment)
  const grantSellerAccess = (userId, durationDays = 30) => {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + durationDays);
    updateUser(userId, {
      adminGranted: true,
      adminGrantedAt: new Date().toISOString().split('T')[0],
      adminGrantedExpiry: expiry.toISOString().split('T')[0],
      plan: 'admin-granted',
      planExpiry: expiry.toISOString().split('T')[0],
    });
  };

  // Admin revokes access from a seller
  const revokeSellerAccess = (userId) => {
    updateUser(userId, {
      adminGranted: false,
      adminGrantedAt: null,
      adminGrantedExpiry: null,
      plan: null,
      planExpiry: null,
    });
  };

  return (
    <AppContext.Provider value={{
      currentUser, users, houses, orders, messages,
      login, loginWithGoogle, register, logout,
      generateOTP, verifyOTP, clearOTP,
      updateUser, deleteUser,
      addHouse, updateHouse, deleteHouse,
      addOrder, updateOrder, sendMessage,
      activatePlan, grantSellerAccess, revokeSellerAccess,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
