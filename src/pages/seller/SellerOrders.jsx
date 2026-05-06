import { useState } from 'react';
import { ShoppingBag, Search, CheckCircle, XCircle, Clock, User, Home, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SellerOrders() {
  const { currentUser, orders, updateOrder, houses } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // ONLY this seller's orders
  const myOrders = orders.filter(o => o.sellerId === currentUser.id);

  const filtered = myOrders.filter(o => {
    const matchSearch =
      o.houseTitle?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    all: myOrders.length,
    pending: myOrders.filter(o => o.status === 'pending').length,
    approved: myOrders.filter(o => o.status === 'approved').length,
    rejected: myOrders.filter(o => o.status === 'rejected').length,
  };

  const statusConfig = {
    pending:  { color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    approved: { color: 'bg-green-100 text-green-700',  icon: CheckCircle },
    rejected: { color: 'bg-red-100 text-red-700',      icon: XCircle },
  };

  return (
    <div className="space-y-5">

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders',    key: 'all',      color: 'bg-blue-50 text-blue-600',     icon: ShoppingBag },
          { label: 'Pending',         key: 'pending',  color: 'bg-yellow-50 text-yellow-600', icon: Clock },
          { label: 'Approved',        key: 'approved', color: 'bg-green-50 text-green-600',   icon: CheckCircle },
          { label: 'Rejected',        key: 'rejected', color: 'bg-red-50 text-red-600',       icon: XCircle },
        ].map(s => (
          <button key={s.key} onClick={() => setStatusFilter(s.key)}
            className={`card p-4 text-left transition-all ${statusFilter === s.key ? 'ring-2 ring-primary-500' : ''}`}>
            <div className={`w-9 h-9 rounded-xl ${s.color} flex items-center justify-center mb-2`}>
              <s.icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-gray-900">{counts[s.key]}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Search + filter bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-10" placeholder="Search by property or customer..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s}
              {s === 'pending' && counts.pending > 0 && (
                <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{counts.pending}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="card p-16 text-center text-gray-400">
            <ShoppingBag className="w-14 h-14 mx-auto mb-4 opacity-20" />
            <p className="font-semibold text-lg">No orders found</p>
            <p className="text-sm mt-1">Orders from customers will appear here</p>
          </div>
        )}

        {filtered.map(order => {
          const config = statusConfig[order.status] || statusConfig.pending;
          const Icon = config.icon;
          const house = houses.find(h => h.id === order.houseId);

          return (
            <div key={order.id}
              className={`card p-5 border-l-4 ${order.status === 'approved' ? 'border-l-green-500' : order.status === 'rejected' ? 'border-l-red-500' : 'border-l-yellow-400'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">

                {/* House thumbnail */}
                {house?.photos?.[0] && (
                  <img src={house.photos[0]} alt={house.title}
                    className="w-full sm:w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                )}

                {/* Order info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{order.houseTitle}</h3>
                      <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                        <User className="w-3.5 h-3.5" />
                        <span>{order.customerName}</span>
                      </div>
                    </div>
                    <span className={`badge ${config.color} flex items-center gap-1 flex-shrink-0`}>
                      <Icon className="w-3 h-3" /> {order.status}
                    </span>
                  </div>

                  {order.message && (
                    <div className="mt-2 flex items-start gap-2 bg-gray-50 rounded-xl px-3 py-2">
                      <MessageSquare className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-600 italic">"{order.message}"</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                    <p className="text-xs text-gray-400">Order placed: {order.createdAt}</p>

                    {/* Actions — only seller can approve/reject their own orders */}
                    {order.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateOrder(order.id, { status: 'approved' })}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors">
                          <CheckCircle className="w-4 h-4" /> Approve
                        </button>
                        <button onClick={() => updateOrder(order.id, { status: 'rejected' })}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition-colors border border-red-200">
                          <XCircle className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    )}
                    {order.status === 'approved' && (
                      <span className="text-sm text-green-600 font-semibold flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Approved
                      </span>
                    )}
                    {order.status === 'rejected' && (
                      <button onClick={() => updateOrder(order.id, { status: 'pending' })}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-50 text-yellow-700 text-sm font-semibold hover:bg-yellow-100 transition-colors border border-yellow-200">
                        <Clock className="w-4 h-4" /> Reopen
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
