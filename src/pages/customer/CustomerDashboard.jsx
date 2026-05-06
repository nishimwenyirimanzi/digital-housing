import { useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, ShoppingBag, MessageSquare, LogOut, Menu, ChevronRight, LayoutDashboard, UserCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import CustomerHome from './CustomerHome';
import CustomerOverview from './CustomerOverview';
import CustomerListings from './CustomerListings';
import CustomerOrders from './CustomerOrders';
import CustomerMessages from './CustomerMessages';
import ProfilePage from '../shared/ProfilePage';
import UserAvatar from '../../components/UserAvatar';

const navLinks = [
  { to: '/customer',          label: 'Dashboard',         icon: LayoutDashboard, end: true },
  { to: '/customer/home',     label: 'Home',              icon: Home },
  { to: '/customer/listings', label: 'Browse Properties', icon: Search },
  { to: '/customer/orders',   label: 'My Orders',         icon: ShoppingBag },
  { to: '/customer/messages', label: 'Messages',          icon: MessageSquare },
  { to: '/customer/profile',  label: 'My Profile',        icon: UserCircle },
];

export default function CustomerDashboard() {
  const { currentUser, logout, messages, users } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const unread = messages.filter(m => m.to === currentUser.id && !m.read).length;
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-gray-900 to-gray-800 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-700">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-black text-white text-sm">DigitalHousing</p>
              <p className="text-xs text-green-400 font-semibold">Customer Portal</p>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navLinks.map(link => {
              const isActive = link.end ? location.pathname === link.to : location.pathname.startsWith(link.to);
              return (
                <Link key={link.to} to={link.to} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${isActive ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
                  <link.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="flex-1">{link.label}</span>
                  {link.to === '/customer/messages' && unread > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">{unread}</span>
                  )}
                  {isActive && <ChevronRight className="w-4 h-4" />}
                </Link>
              );
            })}
          </nav>

          <div className="px-4 py-4 border-t border-gray-700">
            <Link to="/customer/profile" onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl hover:bg-gray-700 transition-colors group">
              <UserAvatar user={liveUser} size="w-9 h-9" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{liveUser.name}</p>
                <p className="text-green-400 text-xs group-hover:text-green-300">Edit Profile</p>
              </div>
              <UserCircle className="w-4 h-4 text-gray-500 group-hover:text-gray-300" />
            </Link>
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-gray-700 hover:text-white transition-all text-sm font-medium">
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
              {navLinks.find(l => l.end ? location.pathname === l.to : location.pathname.startsWith(l.to))?.label || 'Dashboard'}
            </h1>
            <p className="text-xs text-gray-500">Find your perfect home</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {unread > 0 && (
              <Link to="/customer/messages"
                className="flex items-center gap-1.5 bg-red-50 text-red-600 border border-red-200 text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-red-100 transition-colors">
                <MessageSquare className="w-3.5 h-3.5" />
                {unread} new message{unread > 1 ? 's' : ''}
              </Link>
            )}
            <Link to="/customer/profile" className="hover:opacity-80 transition-opacity">
              <UserAvatar user={liveUser} size="w-8 h-8" textSize="text-xs" />
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route index element={<div className="p-6"><CustomerOverview /></div>} />
            <Route path="home"     element={<CustomerHome />} />
            <Route path="listings" element={<div className="p-6"><CustomerListings /></div>} />
            <Route path="orders"   element={<div className="p-6"><CustomerOrders /></div>} />
            <Route path="messages" element={<div className="p-6"><CustomerMessages /></div>} />
            <Route path="profile"  element={<div className="p-6"><ProfilePage /></div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
