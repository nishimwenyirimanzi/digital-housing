import { Link } from 'react-router-dom';
import { Building2, ShoppingBag, MessageSquare, TrendingUp, Plus, ArrowRight, Calendar, AlertTriangle, KeyRound, ShieldOff, CreditCard } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SellerOverview() {
  const { currentUser, users, houses, orders, messages } = useApp();

  // Always read the freshest user record so grant/revoke reflects immediately
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser;

  const myHouses    = houses.filter(h => h.sellerId === currentUser.id);
  const myOrders    = orders.filter(o => o.sellerId === currentUser.id);
  const myMessages  = messages.filter(m => m.to === currentUser.id || m.from === currentUser.id);
  const pendingOrders = myOrders.filter(o => o.status === 'pending');

  // Access logic
  const adminActive = liveUser.adminGranted && (() => {
    const exp = liveUser.adminGrantedExpiry ? new Date(liveUser.adminGrantedExpiry) : null;
    return exp && exp > new Date();
  })();

  const paidActive = liveUser.plan && liveUser.plan !== 'admin-granted' && (() => {
    const exp = liveUser.planExpiry ? new Date(liveUser.planExpiry) : null;
    return exp && exp > new Date();
  })();

  const canUpload = adminActive || paidActive;

  const planExpiry = liveUser.planExpiry ? new Date(liveUser.planExpiry) : null;
  const daysLeft   = planExpiry ? Math.max(0, Math.ceil((planExpiry - new Date()) / 86400000)) : 0;
  const planWarning = canUpload && daysLeft <= 7;

  const stats = [
    { label: 'My Properties',  value: myHouses.length,       icon: Building2,    color: 'bg-blue-50 text-blue-600',   to: '/seller/houses' },
    { label: 'Total Orders',   value: myOrders.length,       icon: ShoppingBag,  color: 'bg-orange-50 text-orange-600', to: '/seller/orders' },
    { label: 'Pending Orders', value: pendingOrders.length,  icon: TrendingUp,   color: 'bg-yellow-50 text-yellow-600', to: '/seller/orders' },
    { label: 'Messages',       value: myMessages.length,     icon: MessageSquare,color: 'bg-purple-50 text-purple-600', to: '/seller/messages' },
  ];

  const statusColor = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' };

  // ── Access status banner ──────────────────────────────────────────────────
  const AccessBanner = () => {
    if (!canUpload) return (
      <div className="card p-5 border-l-4 border-red-500 bg-red-50">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <ShieldOff className="w-5 h-5 text-red-500 flex-shrink-0" />
            <div>
              <p className="font-bold text-red-700">No Active Access</p>
              <p className="text-sm text-red-600">
                {liveUser.adminGranted === false
                  ? 'Your access was revoked by admin. Contact admin or purchase a plan.'
                  : 'Your plan has expired. Renew to continue listing properties.'}
              </p>
            </div>
          </div>
          <Link to="/payment"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all">
            <CreditCard className="w-4 h-4" /> Get Access
          </Link>
        </div>
      </div>
    );

    if (adminActive) return (
      <div className="card p-5 border-l-4 border-purple-500 bg-purple-50">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <KeyRound className="w-5 h-5 text-purple-500 flex-shrink-0" />
            <div>
              <p className="font-bold text-purple-700">Access Granted by Admin</p>
              <p className="text-sm text-purple-600">
                Admin-granted access · Expires: {liveUser.adminGrantedExpiry || 'N/A'} ({daysLeft} days left)
              </p>
            </div>
          </div>
          {daysLeft <= 7 && (
            <Link to="/payment"
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all">
              <CreditCard className="w-4 h-4" /> Upgrade Plan
            </Link>
          )}
        </div>
      </div>
    );

    return (
      <div className={`card p-5 border-l-4 ${planWarning ? 'border-red-500 bg-red-50' : 'border-green-500 bg-green-50'}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            {planWarning
              ? <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              : <Calendar className="w-5 h-5 text-green-600 flex-shrink-0" />}
            <div>
              <p className={`font-bold ${planWarning ? 'text-red-700' : 'text-green-700'}`}>
                {liveUser.plan ? `${liveUser.plan.charAt(0).toUpperCase() + liveUser.plan.slice(1)} Plan Active` : 'Plan Active'}
              </p>
              <p className={`text-sm ${planWarning ? 'text-red-600' : 'text-green-600'}`}>
                Expires: {liveUser.planExpiry} ({daysLeft} days left)
              </p>
            </div>
          </div>
          <Link to="/payment"
            className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all ${planWarning ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}>
            <CreditCard className="w-4 h-4" /> {planWarning ? 'Renew Now' : 'Upgrade Plan'}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <AccessBanner />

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
        {/* Recent Properties */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-900">Recent Properties</h2>
            <Link to="/seller/houses" className="text-sm text-primary-600 font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {myHouses.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm mb-4">No properties yet</p>
              {canUpload && (
                <Link to="/seller/add" className="btn-primary text-sm py-2 px-4 inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add First Property
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {myHouses.slice(0, 4).map(h => (
                <div key={h.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <img src={h.photos?.[0]} alt={h.title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{h.title}</p>
                    <p className="text-xs text-gray-500">{h.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary-600 text-sm">${h.price.toLocaleString()}</p>
                    <span className={`badge text-xs ${h.type === 'rent' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{h.type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-gray-900">Recent Orders</h2>
            <Link to="/seller/orders" className="text-sm text-primary-600 font-semibold flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {myOrders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No orders yet</p>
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
                    <p className="text-xs text-gray-500">by {o.customerName}</p>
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
