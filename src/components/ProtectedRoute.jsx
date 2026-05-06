import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

function sellerHasAccess(user) {
  if (!user || user.role !== 'seller') return true;
  // admin-granted access
  if (user.adminGranted) {
    const expiry = user.adminGrantedExpiry ? new Date(user.adminGrantedExpiry) : null;
    if (expiry && expiry > new Date()) return true;
  }
  // paid plan
  if (user.plan && user.plan !== 'admin-granted') {
    const expiry = user.planExpiry ? new Date(user.planExpiry) : null;
    if (expiry && expiry > new Date()) return true;
  }
  return false;
}

export default function ProtectedRoute({ children, role }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (role && currentUser.role !== role) return <Navigate to={`/${currentUser.role}`} replace />;
  // Seller with no valid access → send to payment
  if (currentUser.role === 'seller' && !sellerHasAccess(currentUser)) {
    return <Navigate to="/payment" replace />;
  }
  return children;
}
