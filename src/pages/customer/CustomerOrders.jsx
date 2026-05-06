import { ShoppingBag, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerOrders() {
  const { currentUser, orders } = useApp();
  const myOrders = orders.filter(o => o.customerId === currentUser.id).sort((a, b) => b.id - a.id);

  const statusConfig = {
    pending: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Clock, label: 'Pending Review' },
    approved: { color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle, label: 'Approved' },
    rejected: { color: 'bg-red-100 text-red-700 border-red-200', icon: XCircle, label: 'Rejected' },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-black text-gray-900 text-lg">My Orders ({myOrders.length})</h2>
      </div>

      {myOrders.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="font-semibold text-lg mb-2">No orders yet</p>
          <p className="text-sm">Browse properties and place your first order</p>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map(order => {
            const config = statusConfig[order.status] || statusConfig.pending;
            const Icon = config.icon;
            return (
              <div key={order.id} className={`card p-5 border-l-4 ${order.status === 'approved' ? 'border-l-green-500' : order.status === 'rejected' ? 'border-l-red-500' : 'border-l-yellow-500'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <ShoppingBag className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{order.houseTitle}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">Seller: {order.sellerName || 'Unknown'}</p>
                      {order.message && (
                        <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-lg px-3 py-2 italic">"{order.message}"</p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">Placed on {order.createdAt}</p>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`badge border ${config.color} flex items-center gap-1`}>
                      <Icon className="w-3 h-3" />{config.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
