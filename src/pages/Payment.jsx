import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Home, CheckCircle, CreditCard, Lock, AlertCircle,
  Smartphone, Building, ChevronRight, ArrowLeft
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PLANS } from '../data/mockData';

// ── MTN Logo ──────────────────────────────────────────────────────────────
function MTNLogo() {
  return (
    <svg viewBox="0 0 60 24" className="h-6 w-auto" fill="none">
      <rect width="60" height="24" rx="4" fill="#FFCC00"/>
      <text x="5" y="17" fontFamily="Arial" fontWeight="900" fontSize="13" fill="#000">MTN</text>
    </svg>
  );
}

// ── PayPal Logo ───────────────────────────────────────────────────────────
function PayPalLogo() {
  return (
    <svg viewBox="0 0 80 24" className="h-6 w-auto" fill="none">
      <text x="0" y="18" fontFamily="Arial" fontWeight="900" fontSize="16">
        <tspan fill="#003087">Pay</tspan><tspan fill="#009cde">Pal</tspan>
      </text>
    </svg>
  );
}

const PAYMENT_METHODS = [
  { id: 'card',     label: 'Credit / Debit Card',  icon: CreditCard,  desc: 'Visa, Mastercard, Amex' },
  { id: 'mtn',      label: 'MTN Mobile Money',      icon: Smartphone,  desc: 'Pay with MTN MoMo' },
  { id: 'paypal',   label: 'PayPal',                icon: null,        desc: 'Pay with your PayPal account' },
  { id: 'bank',     label: 'Bank Transfer',         icon: Building,    desc: 'Direct bank transfer' },
];

export default function Payment() {
  const { users, login, activatePlan, currentUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const { email, password, userId } = location.state || {};

  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [payMethod, setPayMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Card fields
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  // MTN fields
  const [mtn, setMtn] = useState({ phone: '', pin: '' });
  // PayPal fields
  const [paypal, setPaypal] = useState({ email: '', password: '' });
  // Bank fields
  const [bank, setBankState] = useState({ accountName: '', accountNumber: '', bank: '' });

  const plan = PLANS.find(p => p.id === selectedPlan);

  const formatCard   = v => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
  const formatExpiry = v => { const n = v.replace(/\D/g,'').slice(0,4); return n.length >= 3 ? n.slice(0,2)+'/'+n.slice(2) : n; };
  const formatPhone  = v => v.replace(/\D/g,'').slice(0,12);

  const validate = () => {
    if (payMethod === 'card') {
      if (card.number.replace(/\s/g,'').length < 16) return 'Enter a valid 16-digit card number';
      if (!card.name.trim()) return 'Enter the cardholder name';
      if (card.expiry.length < 5) return 'Enter a valid expiry date (MM/YY)';
      if (card.cvv.length < 3) return 'Enter a valid CVV';
    }
    if (payMethod === 'mtn') {
      if (mtn.phone.length < 9) return 'Enter a valid MTN phone number';
      if (mtn.pin.length < 4) return 'Enter your 4-digit MoMo PIN';
    }
    if (payMethod === 'paypal') {
      if (!paypal.email.includes('@')) return 'Enter a valid PayPal email';
      if (paypal.password.length < 4) return 'Enter your PayPal password';
    }
    if (payMethod === 'bank') {
      if (!bank.accountName.trim()) return 'Enter account holder name';
      if (bank.accountNumber.length < 8) return 'Enter a valid account number';
      if (!bank.bank.trim()) return 'Enter your bank name';
    }
    return null;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1800));

    let targetUserId = userId;
    if (!targetUserId && email) targetUserId = users.find(u => u.email === email)?.id;
    if (!targetUserId && currentUser) targetUserId = currentUser.id;

    if (targetUserId) {
      activatePlan(targetUserId, plan);
      await new Promise(r => setTimeout(r, 300));
      setSuccess(true);
      setTimeout(() => {
        if (email && password) {
          const result = login(email, password);
          if (result.success) { navigate('/seller'); return; }
        }
        navigate('/seller');
      }, 2000);
    }
    setLoading(false);
  };

  if (success) return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-md w-full">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Payment Successful!</h2>
        <p className="text-gray-500 mb-2">Your <span className="font-bold text-primary-600">{plan?.label}</span> plan is now active.</p>
        <p className="text-sm text-gray-400">Redirecting to your dashboard...</p>
        <div className="mt-4 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary-600 rounded-full animate-pulse" style={{ width: '70%' }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <Home className="w-6 h-6 text-primary-600" />
            </div>
            <span className="font-black text-xl text-white">Digital<span className="text-yellow-400">Housing</span></span>
          </Link>
          <h1 className="text-3xl font-black text-white mb-2">Activate Your Seller Plan</h1>
          <p className="text-blue-200">Choose a plan and payment method to start listing properties</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-4 sm:gap-6">

          {/* ── Left: Plan + Method selection ── */}
          <div className="lg:col-span-2 space-y-5">
            {/* Plan picker */}
            <div className="bg-white rounded-2xl p-6 shadow-xl">
              <h2 className="font-black text-gray-900 text-lg mb-4">Select Plan</h2>
              <div className="space-y-3">
                {PLANS.map(p => (
                  <button key={p.id} onClick={() => setSelectedPlan(p.id)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${selectedPlan === p.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedPlan === p.id ? 'border-primary-500 bg-primary-500' : 'border-gray-300'}`}>
                          {selectedPlan === p.id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900 text-sm">{p.label}</span>
                            {p.badge && <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-full">{p.badge}</span>}
                          </div>
                          <p className="text-xs text-gray-500">{p.duration} days</p>
                        </div>
                      </div>
                      <span className="font-black text-primary-600">${p.price}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>{plan?.label} Plan</span><span>${plan?.price}</span>
                </div>
                <div className="flex justify-between font-black text-gray-900 text-base">
                  <span>Total</span>
                  <span className="text-primary-600">${plan?.price}</span>
                </div>
              </div>

              <div className="mt-4 space-y-1.5">
                {['Unlimited property listings', 'Customer messaging', 'Orders management', 'Analytics dashboard'].map(f => (
                  <div key={f} className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />{f}
                  </div>
                ))}
              </div>
            </div>

            {/* Payment method picker */}
            <div className="bg-white rounded-2xl p-6 shadow-xl">
              <h2 className="font-black text-gray-900 text-lg mb-4">Payment Method</h2>
              <div className="space-y-2">
                {PAYMENT_METHODS.map(m => (
                  <button key={m.id} onClick={() => setPayMethod(m.id)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${payMethod === m.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${payMethod === m.id ? 'border-primary-500 bg-primary-500' : 'border-gray-300'}`}>
                      {payMethod === m.id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">{m.label}</p>
                      <p className="text-xs text-gray-500">{m.desc}</p>
                    </div>
                    {m.id === 'mtn' && <MTNLogo />}
                    {m.id === 'paypal' && <PayPalLogo />}
                    {m.icon && m.id !== 'mtn' && <m.icon className="w-5 h-5 text-gray-400 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Payment form ── */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl p-8 shadow-xl h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-black text-gray-900 text-xl">
                  {PAYMENT_METHODS.find(m => m.id === payMethod)?.label}
                </h2>
                <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                  <Lock className="w-3 h-3" /> SSL Secured
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </div>
              )}

              <form onSubmit={handlePay} className="space-y-4">

                {/* ── Card ── */}
                {payMethod === 'card' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Card Number</label>
                      <div className="relative">
                        <input className="input font-mono pr-16" placeholder="1234 5678 9012 3456"
                          value={card.number} onChange={e => setCard(p => ({ ...p, number: formatCard(e.target.value) }))} maxLength={19} required />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                          {['V','M'].map(b => <span key={b} className="text-xs font-black text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{b}</span>)}
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Cardholder Name</label>
                      <input className="input" placeholder="Name as on card"
                        value={card.name} onChange={e => setCard(p => ({ ...p, name: e.target.value }))} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Date</label>
                        <input className="input" placeholder="MM/YY"
                          value={card.expiry} onChange={e => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))} maxLength={5} required />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">CVV</label>
                        <input className="input" placeholder="•••" type="password"
                          value={card.cvv} onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g,'').slice(0,4) }))} required />
                      </div>
                    </div>
                  </>
                )}

                {/* ── MTN Mobile Money ── */}
                {payMethod === 'mtn' && (
                  <>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
                      <MTNLogo />
                      <div className="text-sm text-yellow-800">
                        <p className="font-bold mb-1">How MTN MoMo Payment Works</p>
                        <ol className="list-decimal list-inside space-y-1 text-xs">
                          <li>Enter your MTN Mobile Money phone number</li>
                          <li>Enter your 4-digit MoMo PIN to authorize</li>
                          <li>You will receive an SMS confirmation</li>
                          <li>Your account will be activated instantly</li>
                        </ol>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">MTN Phone Number</label>
                      <div className="flex gap-2">
                        <div className="flex items-center gap-2 px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 flex-shrink-0">
                          <span>🇷🇼</span> +250
                        </div>
                        <input className="input flex-1" placeholder="7XX XXX XXX"
                          value={mtn.phone} onChange={e => setMtn(p => ({ ...p, phone: formatPhone(e.target.value) }))} required />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">Enter the number registered with MTN MoMo</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">MoMo PIN</label>
                      <input className="input tracking-widest" placeholder="••••" type="password" maxLength={4}
                        value={mtn.pin} onChange={e => setMtn(p => ({ ...p, pin: e.target.value.replace(/\D/g,'').slice(0,4) }))} required />
                      <p className="text-xs text-gray-400 mt-1">Your 4-digit Mobile Money PIN</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700 flex items-start gap-2">
                      <Lock className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span>Your PIN is encrypted and never stored. You will receive an SMS to confirm the transaction.</span>
                    </div>
                  </>
                )}

                {/* ── PayPal ── */}
                {payMethod === 'paypal' && (
                  <>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3">
                      <PayPalLogo />
                      <p className="text-sm text-blue-700">Sign in with your PayPal account to complete payment securely.</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">PayPal Email</label>
                      <input type="email" className="input" placeholder="you@example.com"
                        value={paypal.email} onChange={e => setPaypal(p => ({ ...p, email: e.target.value }))} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">PayPal Password</label>
                      <input type="password" className="input" placeholder="••••••••"
                        value={paypal.password} onChange={e => setPaypal(p => ({ ...p, password: e.target.value }))} required />
                    </div>
                  </>
                )}

                {/* ── Bank Transfer ── */}
                {payMethod === 'bank' && (
                  <>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-700">
                      <p className="font-bold mb-2 flex items-center gap-2"><Building className="w-4 h-4" /> Bank Transfer Instructions</p>
                      <div className="space-y-1 text-xs">
                        <p><span className="font-semibold">Bank:</span> Digital Housing Bank</p>
                        <p><span className="font-semibold">Account Name:</span> DigitalHousing Ltd</p>
                        <p><span className="font-semibold">Account Number:</span> 0123456789</p>
                        <p><span className="font-semibold">Reference:</span> SELLER-{Date.now().toString().slice(-6)}</p>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">Fill in your details below to confirm your transfer.</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Your Account Holder Name</label>
                      <input className="input" placeholder="Full name on bank account"
                        value={bank.accountName} onChange={e => setBankState(p => ({ ...p, accountName: e.target.value }))} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Your Account Number</label>
                      <input className="input font-mono" placeholder="Account number"
                        value={bank.accountNumber} onChange={e => setBankState(p => ({ ...p, accountNumber: e.target.value.replace(/\D/g,'') }))} required />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Your Bank Name</label>
                      <input className="input" placeholder="e.g. Bank of Kigali"
                        value={bank.bank} onChange={e => setBankState(p => ({ ...p, bank: e.target.value }))} required />
                    </div>
                  </>
                )}

                {/* Pay button */}
                <button type="submit" disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-xl transition-all text-base shadow-lg disabled:opacity-60 disabled:cursor-not-allowed mt-2">
                  {loading ? (
                    <><svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Processing...</>
                  ) : (
                    <><Lock className="w-4 h-4" /> Pay ${plan?.price} — Activate {plan?.label} Plan</>
                  )}
                </button>

                <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3" /> 256-bit SSL encryption · Your data is safe
                </p>
              </form>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/login" className="inline-flex items-center gap-2 text-blue-200 hover:text-white text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
