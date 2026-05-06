import { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Plus, MessageSquare,
  ShoppingBag, LogOut, Home, Menu, ChevronRight, KeyRound, ShieldOff, UserCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import SellerOverview from './SellerOverview';
import SellerHouses from './SellerHouses';
import SellerAddHouse from './SellerAddHouse';
import SellerMessages from './SellerMessages';
import SellerOrders from './SellerOrders';
import AccessBlocked from '../../components/AccessBlocked';
import ProfilePage from '../shared/ProfilePage';
import UserAvatar from '../../components/UserAvatar';

const navLinks = [
  { to: '/seller',          label: 'Overview',      icon: LayoutDashboard, end: true },
  { to: '/seller/houses',   label: 'My Properties', icon: Building2 },
  { to: '/seller/orders',   label: 'Orders',        icon: ShoppingBag },
  { to: '/seller/add',      label: 'Add Property',  icon: Plus },
  { to: '/seller/messages', label: 'Messages',      icon: MessageSquare },
  { to: '/seller/profile',  label: 'My Profile',    icon: UserCircle },
];

function hasAccess(user) {
  if (!user) return false;
  if (user.adminGranted) {
    const exp = user.adminGrantedExpiry ? new Date(user.adminGrantedExpiry) : null;
    if (exp && exp > new Date()) return true;
  }
  if (user.plan && user.plan !== 'admin-granted') {
    const exp = user.planExpiry ? new Date(user.planExpiry) : null;
    if (exp && exp > new Date()) return true;
  }
  return false;
}

export default function SellerDashboard() {
  const { currentUser, logout, orders, users } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const pendingCount = orders.filter(o => o.sellerId === currentUser.id && o.status === 'pending').length;
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser;
  const canUpload = hasAccess(liveUser);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-primary-900 to-primary-700 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-primary-600">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center">
              <Home className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="font-black text-white text-sm">DigitalHousing</p>
              <p className="text-xs text-yellow-300 font-semibold">Seller Portal</p>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navLinks.map(link => {
              const isActive = link.end ? location.pathname === link.to : location.pathname.startsWith(link.to);
              const locked = !canUpload && (link.to === '/seller/houses' || link.to === '/seller/add');
              return (
                <Link key={link.to} to={link.to} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${isActive ? 'bg-white text-primary-600 shadow-lg' : 'text-primary-100 hover:bg-primary-800 hover:text-white'}
                    ${locked ? 'opacity-50' : ''}`}>
                  <link.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="flex-1">{link.label}</span>
                  {locked && <ShieldOff className="w-3.5 h-3.5 text-red-300" />}
                  {link.to === '/seller/orders' && pendingCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">{pendingCount}</span>
                  )}
                  {isActive && !locked && <ChevronRight className="w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          <div className="px-4 pb-2">
            {canUpload ? (
              <div className="flex items-center gap-2 bg-green-500/20 border border-green-400/30 rounded-xl px-3 py-2">
                <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" />
                <p className="text-xs text-green-200 font-semibold">
                  {liveUser.adminGranted ? 'Admin Access Active' : 'Plan Active'}
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/30 rounded-xl px-3 py-2">
                <ShieldOff className="w-3.5 h-3.5 text-red-300 flex-shrink-0" />
                <p className="text-xs text-red-200 font-semibold">No Active Access</p>
              </div>
            )}
          </div>

          <div className="px-4 py-4 border-t border-primary-600">
            <Link to="/seller/profile" onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl hover:bg-primary-800 transition-colors group">
              <UserAvatar user={liveUser} size="w-9 h-9" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{liveUser.name}</p>
                <p className="text-yellow-300 text-xs group-hover:text-yellow-200 capitalize">
                  {liveUser.adminGranted ? 'Admin Granted' : liveUser.plan ? `${liveUser.plan} Plan` : 'No Plan'}
                </p>
              </div>
              <UserCircle className="w-4 h-4 text-primary-300 group-hover:text-white" />
            </Link>
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-primary-100 hover:bg-primary-800 hover:text-white transition-all text-sm font-medium">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 shadow-sm">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-black text-gray-900 text-lg">
              {navLinks.find(l => l.end ? location.pathname === l.to : location.pathname.startsWith(l.to))?.label || 'Overview'}
            </h1>
            <p className="text-xs text-gray-500">Manage your properties and customers</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {pendingCount > 0 && (
              <Link to="/seller/orders"
                className="flex items-center gap-1.5 bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-red-100 transition-colors">
                <ShoppingBag className="w-3.5 h-3.5" />
                {pendingCount} pending order{pendingCount > 1 ? 's' : ''}
              </Link>
            )}
            {liveUser.adminGranted && (
              <span className="flex items-center gap-1 bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-purple-200">
                <KeyRound className="w-3 h-3" /> Admin Access
              </span>
            )}
            {!canUpload && (
              <span className="flex items-center gap-1 bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-red-200">
                <ShieldOff className="w-3 h-3" /> Access Blocked
              </span>
            )}
            <Link to="/seller/profile" className="hover:opacity-80 transition-opacity">
              <UserAvatar user={liveUser} size="w-8 h-8" textSize="text-xs" />
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route index element={<SellerOverview />} />
            <Route path="houses"   element={canUpload ? <SellerHouses />   : <AccessBlocked reason={liveUser.adminGranted === false ? 'revoked' : 'expired'} />} />
            <Route path="orders"   element={<SellerOrders />} />
            <Route path="add"      element={canUpload ? <SellerAddHouse /> : <AccessBlocked reason={liveUser.adminGranted === false ? 'revoked' : 'expired'} />} />
            <Route path="messages" element={<SellerMessages />} />
            <Route path="profile"  element={<ProfilePage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
