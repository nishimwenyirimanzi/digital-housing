import { Link } from 'react-router-dom';
import { Users, Building2, ShoppingBag, DollarSign, TrendingUp, UserCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminOverview() {
  const { users, houses, orders } = useApp();

  const sellers = users.filter(u => u.role === 'seller');
  const customers = users.filter(u => u.role === 'customer');
  const pendingOrders = orders.filter(o => o.status === 'pending');
  const revenue = sellers.filter(u => u.plan).length * 29.99;

  const stats = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'bg-blue-50 text-blue-600', change: '+12%' },
    { label: 'Active Sellers', value: sellers.length, icon: UserCheck, color: 'bg-green-50 text-green-600', change: '+5%' },
    { label: 'Properties Listed', value: houses.length, icon: Building2, color: 'bg-purple-50 text-purple-600', change: '+18%' },
    { label: 'Pending Orders', value: pendingOrders.length, icon: ShoppingBag, color: 'bg-orange-50 text-orange-600', change: '+3%' },
    { label: 'Est. Revenue', value: `$${revenue.toFixed(0)}`, icon: DollarSign, color: 'bg-emerald-50 text-emerald-600', change: '+22%' },
    { label: 'Total Orders', value: orders.length, icon: TrendingUp, color: 'bg-pink-50 text-pink-600', change: '+8%' },
  ];

  const recentUsers = [...users].sort((a, b) => b.id - a.id).slice(0, 5);
  const recentOrders = [...orders].sort((a, b) => b.id - a.id).slice(0, 5);

  const statusColor = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' };
  const roleColor = { admin: 'bg-red-100 text-red-700', seller: 'bg-blue-100 text-blue-700', customer: 'bg-green-100 text-green-700' };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(s => (
          <div key={s.label} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl ${s.color} flex items-center justify-center`}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">{s.change}</span>
            </div>
            <p className="text-2xl font-black text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-900">Recent Users</h2>
            <Link to="/admin/users" className="text-sm text-primary-600 font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentUsers.map(user => (
              <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                  {user.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
                <span className={`badge text-xs ${roleColor[user.role]}`}>{user.role}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-primary-600 font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 && <p className="text-gray-400 text-sm text-center py-4">No orders yet</p>}
            {recentOrders.map(order => (
              <div key={order.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{order.houseTitle}</p>
                  <p className="text-xs text-gray-500">by {order.customerName}</p>
                </div>
                <span className={`badge text-xs ${statusColor[order.status] || 'bg-gray-100 text-gray-600'}`}>{order.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Suspended / Alerts */}
      {users.filter(u => u.status === 'suspended').length > 0 && (
        <div className="card p-5 border-l-4 border-red-500">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <div>
              <p className="font-bold text-gray-900">Suspended Accounts</p>
              <p className="text-sm text-gray-500">{users.filter(u => u.status === 'suspended').length} account(s) are currently suspended</p>
            </div>
            <Link to="/admin/users" className="ml-auto btn-primary text-sm py-2 px-4">Review</Link>
          </div>
        </div>
      )}
    </div>
  );
}
