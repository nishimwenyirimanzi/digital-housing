import { Link } from 'react-router-dom';
import { ShieldOff, CreditCard, Mail, ArrowRight, Clock } from 'lucide-react';

export default function AccessBlocked({ reason = 'expired' }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md px-6">
        {/* Icon */}
        <div className="w-20 h-20 bg-red-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <ShieldOff className="w-10 h-10 text-red-500" />
        </div>

        <h2 className="text-2xl font-black text-gray-900 mb-3">
          {reason === 'revoked' ? 'Access Revoked' : 'Access Expired'}
        </h2>

        <p className="text-gray-500 mb-6 leading-relaxed">
          {reason === 'revoked'
            ? 'Your access to upload and manage properties has been revoked by the admin. Please contact support or purchase a plan to regain access.'
            : 'Your seller access has expired. Renew your plan or contact the admin to continue listing properties.'}
        </p>

        {/* Options */}
        <div className="space-y-3">
          <Link to="/payment"
            className="flex items-center justify-center gap-2 w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-xl transition-all">
            <CreditCard className="w-4 h-4" />
            Purchase a Plan
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link to="/customer/messages"
            className="flex items-center justify-center gap-2 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-all">
            <Mail className="w-4 h-4" />
            Contact Admin
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
          <Clock className="w-3.5 h-3.5" />
          <span>Access is checked in real-time</span>
        </div>
      </div>
    </div>
  );
}
