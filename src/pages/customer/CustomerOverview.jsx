import { Link } from 'react-router-dom';
import { Search, ShoppingBag, MessageSquare, Building2, ArrowRight, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerOverview() {
  const { currentUser, houses, orders, messages } = useApp();

  const myOrders = orders.filter(o => o.customerId === currentUser.id);
  const myMessages = messages.filter(m => m.from === currentUser.id || m.to === currentUser.id);
  const availableHouses = houses.filter(h => h.status === 'available');

  const stats = [
    { label: 'Available Properties', value: availableHouses.length, icon: Building2, color: 'bg-blue-50 text-blue-600', to: '/customer/listings' },
    { label: 'My Orders', value: myOrders.length, icon: ShoppingBag, color: 'bg-orange-50 text-orange-600', to: '/customer/orders' },
    { label: 'Messages', value: myMessages.length, icon: MessageSquare, color: 'bg-purple-50 text-purple-600', to: '/customer/messages' },
    { label: 'Approved Orders', value: myOrders.filter(o => o.status === 'approved').length, icon: TrendingUp, color: 'bg-green-50 text-green-600', to: '/customer/orders' },
  ];

  const statusColor = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-black mb-1">Welcome back, {currentUser.name.split(' ')[0]}! 👋</h2>
        <p className="text-primary-100 mb-4">Find your perfect home from {availableHouses.length} available properties</p>
        <Link to="/customer/listings" className="inline-flex items-center gap-2 bg-white text-primary-600 font-bold px-5 py-2.5 rounded-xl hover:bg-gray-100 transition-all text-sm">
          <Search className="w-4 h-4" /> Browse Properties <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Link key={s.label} to={s.to} className="card p-5 hover:shadow-md transition-shadow">
            <div className={`w-11 h-11 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-black text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Featured Properties */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-900">Featured Properties</h2>
            <Link to="/customer/listings" className="text-sm text-primary-600 font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {houses.filter(h => h.featured && h.status === 'available').slice(0, 3).map(h => (
              <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <img src={h.photos?.[0]} alt={h.title} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{h.title}</p>
                  <p className="text-xs text-gray-500">{h.location}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-primary-600 text-sm">${h.price.toLocaleString()}</p>
                  <span className={`badge text-xs ${h.type === 'rent' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{h.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* My Orders */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-900">My Orders</h2>
            <Link to="/customer/orders" className="text-sm text-primary-600 font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {myOrders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm mb-4">No orders yet</p>
              <Link to="/customer/listings" className="btn-primary text-sm py-2 px-4">Browse Properties</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myOrders.slice(0, 4).map(o => (
                <div key={o.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <ShoppingBag className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{o.houseTitle}</p>
                    <p className="text-xs text-gray-500">{o.createdAt}</p>
                  </div>
                  <span className={`badge text-xs ${statusColor[o.status]}`}>{o.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
