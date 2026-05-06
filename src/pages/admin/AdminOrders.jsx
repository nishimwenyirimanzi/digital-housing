import { useState } from 'react';
import {
  ShoppingBag, Search, CheckCircle, XCircle, Clock,
  MapPin, User, Building2, MessageSquare, X, Eye, RotateCcw
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import UserAvatar from '../../components/UserAvatar';

const STATUS_CONFIG = {
  pending:  { color: 'bg-yellow-100 text-yellow-700', border: 'border-l-yellow-400', icon: Clock,        label: 'Pending' },
  approved: { color: 'bg-green-100 text-green-700',   border: 'border-l-green-500',  icon: CheckCircle,  label: 'Approved' },
  rejected: { color: 'bg-red-100 text-red-700',       border: 'border-l-red-500',    icon: XCircle,      label: 'Rejected' },
};

export default function AdminOrders() {
  const { orders, houses, users, updateOrder } = useApp();
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sellerFilter, setSellerFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const sellers = users.filter(u => u.role === 'seller');

  const counts = {
    all:      orders.length,
    pending:  orders.filter(o => o.status === 'pending').length,
    approved: orders.filter(o => o.status === 'approved').length,
    rejected: orders.filter(o => o.status === 'rejected').length,
  };

  const filtered = orders.filter(o => {
    const matchSearch = o.houseTitle?.toLowerCase().includes(search.toLowerCase()) ||
                        o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
                        o.sellerName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchSeller = sellerFilter === 'all' || String(o.sellerId) === sellerFilter;
    return matchSearch && matchStatus && matchSeller;
  }).sort((a, b) => b.id - a.id);

  const getHouse    = (id) => houses.find(h => h.id === id);
  const getCustomer = (id) => users.find(u => u.id === id);
  const getSeller   = (id) => users.find(u => u.id === id);

  return (
    <div className="space-y-5">

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { key: 'all',      label: 'Total Orders',  icon: ShoppingBag,  color: 'bg-blue-50 text-blue-600' },
          { key: 'pending',  label: 'Pending',        icon: Clock,        color: 'bg-yellow-50 text-yellow-600' },
          { key: 'approved', label: 'Approved',       icon: CheckCircle,  color: 'bg-green-50 text-green-600' },
          { key: 'rejected', label: 'Rejected',       icon: XCircle,      color: 'bg-red-50 text-red-600' },
        ].map(s => (
          <button key={s.key} onClick={() => setStatusFilter(s.key)}
            className={`card p-4 text-left transition-all hover:shadow-md ${statusFilter === s.key ? 'ring-2 ring-primary-500' : ''}`}>
            <div className={`w-9 h-9 rounded-xl ${s.color} flex items-center justify-center mb-2`}>
              <s.icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-gray-900">{counts[s.key]}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-10" placeholder="Search by property, customer, or seller..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all
                ${statusFilter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s}
            </button>
          ))}
          <select className="input text-sm py-2 px-3 w-auto"
            value={sellerFilter} onChange={e => setSellerFilter(e.target.value)}>
            <option value="all">All Sellers</option>
            {sellers.map(s => <option key={s.id} value={String(s.id)}>{s.name}</option>)}
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-500">
        Showing <span className="font-semibold text-gray-700">{filtered.length}</span> order{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Order cards */}
      {filtered.length === 0 && (
        <div className="card p-16 text-center text-gray-400">
          <ShoppingBag className="w-14 h-14 mx-auto mb-4 opacity-20" />
          <p className="font-semibold text-lg">No orders found</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(order => {
          const cfg      = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
          const Icon     = cfg.icon;
          const house    = getHouse(order.houseId);
          const customer = getCustomer(order.customerId);
          const seller   = getSeller(order.sellerId);

          return (
            <div key={order.id}
              className={`card p-5 border-l-4 ${cfg.border} hover:shadow-md transition-shadow`}>
              <div className="flex flex-col sm:flex-row gap-4">

                {/* Property photo */}
                {house?.photos?.[0] && (
                  <img src={house.photos[0]} alt={house.title}
                    className="w-full sm:w-24 h-24 rounded-xl object-cover flex-shrink-0" />
                )}

                {/* Order info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900">{order.houseTitle}</h3>
                      {house && (
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <MapPin className="w-3 h-3" />{house.location}
                          <span className="mx-1">·</span>
                          <span className="font-semibold text-primary-600">
                            ${house.price.toLocaleString()}{house.type === 'rent' ? '/mo' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className={`badge ${cfg.color} flex items-center gap-1 flex-shrink-0`}>
                      <Icon className="w-3 h-3" /> {cfg.label}
                    </span>
                  </div>

                  {/* Customer + Seller row */}
                  <div className="flex flex-wrap gap-4 mb-2">
                    <div className="flex items-center gap-2 text-sm">
                      <UserAvatar user={customer} size="w-6 h-6" textSize="text-xs" rounded="rounded-full" />
                      <div>
                        <span className="text-xs text-gray-400">Customer: </span>
                        <span className="font-semibold text-gray-800">{order.customerName}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <UserAvatar user={seller} size="w-6 h-6" textSize="text-xs" rounded="rounded-full" />
                      <div>
                        <span className="text-xs text-gray-400">Seller: </span>
                        <span className="font-semibold text-gray-800">{order.sellerName || '—'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Message preview */}
                  {order.message && (
                    <div className="flex items-start gap-2 bg-gray-50 rounded-xl px-3 py-2 mb-2">
                      <MessageSquare className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-gray-600 italic truncate">"{order.message}"</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs text-gray-400">Order #{order.id} · {order.createdAt}</p>
                    <div className="flex gap-2">
                      <button onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors">
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                      {order.status === 'pending' && (
                        <>
                          <button onClick={() => updateOrder(order.id, { status: 'approved' })}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold transition-colors">
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button onClick={() => updateOrder(order.id, { status: 'rejected' })}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors border border-red-200">
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}
                      {order.status !== 'pending' && (
                        <button onClick={() => updateOrder(order.id, { status: 'pending' })}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-50 hover:bg-yellow-100 text-yellow-700 text-xs font-semibold transition-colors border border-yellow-200">
                          <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Order Detail Modal ── */}
      {selectedOrder && (() => {
        const order    = selectedOrder;
        const cfg      = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
        const Icon     = cfg.icon;
        const house    = getHouse(order.houseId);
        const customer = getCustomer(order.customerId);
        const seller   = getSeller(order.sellerId);

        return (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}>

              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-black text-gray-900 text-lg">Order Details</h2>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Status */}
                <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                  order.status === 'approved' ? 'bg-green-50 border-green-200' :
                  order.status === 'rejected' ? 'bg-red-50 border-red-200' :
                  'bg-yellow-50 border-yellow-200'}`}>
                  <Icon className={`w-5 h-5 ${
                    order.status === 'approved' ? 'text-green-600' :
                    order.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'}`} />
                  <div>
                    <p className="font-bold text-gray-900">Status: {cfg.label}</p>
                    <p className="text-xs text-gray-500">Order #{order.id} · Placed on {order.createdAt}</p>
                  </div>
                </div>

                {/* Property */}
                {house && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Property</p>
                    <div className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                      {house.photos?.[0] && (
                        <img src={house.photos[0]} alt={house.title}
                          className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 text-sm">{house.title}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />{house.location}
                        </p>
                        <p className="text-sm font-black text-primary-600 mt-1">
                          ${house.price.toLocaleString()}{house.type === 'rent' ? '/mo' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Customer */}
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Customer</p>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <UserAvatar user={customer} size="w-10 h-10" rounded="rounded-full" />
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{order.customerName}</p>
                      <p className="text-xs text-gray-500">{customer?.email}</p>
                      <p className="text-xs text-gray-400">Joined {customer?.joined}</p>
                    </div>
                  </div>
                </div>

                {/* Seller */}
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Seller</p>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <UserAvatar user={seller} size="w-10 h-10" rounded="rounded-full" />
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{order.sellerName}</p>
                      <p className="text-xs text-gray-500">{seller?.email}</p>
                      {seller?.plan && (
                        <span className="badge bg-blue-100 text-blue-700 text-xs mt-1 capitalize">{seller.plan} plan</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Message */}
                {order.message && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Customer Message</p>
                    <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700 italic">"{order.message}"</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  {order.status === 'pending' && (
                    <>
                      <button onClick={() => { updateOrder(order.id, { status: 'approved' }); setSelectedOrder(null); }}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-all">
                        <CheckCircle className="w-4 h-4" /> Approve
                      </button>
                      <button onClick={() => { updateOrder(order.id, { status: 'rejected' }); setSelectedOrder(null); }}
                        className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-3 rounded-xl transition-all border border-red-200">
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </>
                  )}
                  {order.status !== 'pending' && (
                    <button onClick={() => { updateOrder(order.id, { status: 'pending' }); setSelectedOrder(null); }}
                      className="flex-1 flex items-center justify-center gap-2 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 font-semibold py-3 rounded-xl transition-all border border-yellow-200">
                      <RotateCcw className="w-4 h-4" /> Reset to Pending
                    </button>
                  )}
                  <button onClick={() => setSelectedOrder(null)} className="btn-secondary px-6">Close</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
