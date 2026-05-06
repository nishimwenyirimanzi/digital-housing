import { useState } from 'react';
import {
  Search, Edit2, Trash2, UserX, UserCheck, X, Save, Shield,
  Key, KeyRound, CheckCircle, XCircle, Clock, Building2, CalendarCheck, AlertTriangle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../data/mockData';
import UserAvatar from '../../components/UserAvatar';

const GRANT_DURATIONS = [
  { label: '7 days',    days: 7 },
  { label: '30 days',   days: 30 },
  { label: '90 days',   days: 90 },
  { label: '1 year',    days: 365 },
  { label: 'Unlimited', days: 36500 },
];

export default function AdminUsers() {
  const { users, houses, updateUser, deleteUser, grantSellerAccess, revokeSellerAccess } = useApp();

  const [tab, setTab]             = useState('all');       // 'all' | 'sellers'
  const [search, setSearch]       = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editUser, setEditUser]   = useState(null);
  const [editForm, setEditForm]   = useState({});

  // Grant access modal state
  const [grantTarget, setGrantTarget]   = useState(null);  // seller user object
  const [grantDays, setGrantDays]       = useState(30);
  const [grantNote, setGrantNote]       = useState('');
  const [grantSuccess, setGrantSuccess] = useState(null);  // seller name after grant

  // ── helpers ──────────────────────────────────────────────────────────────
  const sellers = users.filter(u => u.role === 'seller');

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const sellerAccessStatus = (seller) => {
    if (seller.adminGranted) {
      const expiry = seller.adminGrantedExpiry ? new Date(seller.adminGrantedExpiry) : null;
      if (!expiry || expiry > new Date()) return 'admin-granted';
      return 'expired';
    }
    if (seller.plan && seller.plan !== 'admin-granted') {
      const expiry = seller.planExpiry ? new Date(seller.planExpiry) : null;
      if (expiry && expiry > new Date()) return 'paid';
      return 'expired';
    }
    return 'none';
  };

  const daysLeft = (dateStr) => {
    if (!dateStr) return 0;
    return Math.max(0, Math.ceil((new Date(dateStr) - new Date()) / 86400000));
  };

  const openEdit = (user) => {
    setEditUser(user);
    setEditForm({ name: user.name, email: user.email, role: user.role });
  };
  const saveEdit = () => { updateUser(editUser.id, editForm); setEditUser(null); };
  const toggleStatus = (user) =>
    updateUser(user.id, { status: user.status === 'active' ? 'suspended' : 'active' });

  const handleGrant = () => {
    grantSellerAccess(grantTarget.id, grantDays);
    setGrantSuccess(grantTarget.name);
    setGrantTarget(null);
    setGrantNote('');
    setGrantDays(30);
    setTimeout(() => setGrantSuccess(null), 3000);
  };

  // ── color maps ────────────────────────────────────────────────────────────
  const roleColor   = { admin: 'bg-red-100 text-red-700', seller: 'bg-blue-100 text-blue-700', customer: 'bg-green-100 text-green-700' };
  const statusColor = { active: 'bg-green-100 text-green-700', suspended: 'bg-red-100 text-red-700' };
  const accessColor = {
    'admin-granted': 'bg-purple-100 text-purple-700',
    paid:            'bg-green-100 text-green-700',
    expired:         'bg-red-100 text-red-700',
    none:            'bg-gray-100 text-gray-500',
  };
  const accessLabel = {
    'admin-granted': 'Admin Granted',
    paid:            'Paid Plan',
    expired:         'Expired',
    none:            'No Access',
  };

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">

      {/* Success toast */}
      {grantSuccess && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-green-600 text-white px-5 py-3 rounded-2xl shadow-2xl animate-bounce">
          <CheckCircle className="w-5 h-5" />
          <span className="font-semibold">Access granted to {grantSuccess}!</span>
        </div>
      )}

      {/* Tab switcher */}
      <div className="flex gap-2">
        {[
          { key: 'all',     label: 'All Users',     icon: Shield },
          { key: 'sellers', label: 'Seller Access',  icon: Key },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
              ${tab === t.key ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            <t.icon className="w-4 h-4" />
            {t.label}
            {t.key === 'sellers' && sellers.filter(s => sellerAccessStatus(s) === 'none' || sellerAccessStatus(s) === 'expired').length > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                {sellers.filter(s => sellerAccessStatus(s) === 'none' || sellerAccessStatus(s) === 'expired').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB: ALL USERS ─────────────────────────────────────────────────── */}
      {tab === 'all' && (
        <>
          <div className="card p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className="input pl-10" placeholder="Search by name or email..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2 flex-wrap">
              {['all', 'admin', 'seller', 'customer'].map(r => (
                <button key={r} onClick={() => setRoleFilter(r)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all
                    ${roleFilter === r ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['User', 'Role', 'Status', 'Plan / Access', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} size="w-9 h-9" />
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge ${roleColor[user.role]}`}>{user.role}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge ${statusColor[user.status] || 'bg-gray-100 text-gray-600'}`}>
                          {user.status || 'active'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {user.role === 'seller' ? (
                          <div>
                            {(() => {
                              const st = sellerAccessStatus(user);
                              return (
                                <div className="flex items-center gap-2">
                                  <span className={`badge text-xs ${accessColor[st]}`}>{accessLabel[st]}</span>
                                  {(st === 'none' || st === 'expired') && (
                                    <button onClick={() => { setGrantTarget(user); setGrantDays(30); }}
                                      className="text-xs text-purple-600 font-semibold hover:underline flex items-center gap-1">
                                      <Key className="w-3 h-3" /> Grant
                                    </button>
                                  )}
                                </div>
                              );
                            })()}
                            {user.planExpiry && (
                              <p className="text-xs text-gray-400 mt-0.5">Expires: {user.planExpiry}</p>
                            )}
                          </div>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">{user.joined}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(user)}
                            className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" title="Edit">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => toggleStatus(user)}
                            className={`p-2 rounded-lg transition-colors ${user.status === 'suspended' ? 'hover:bg-green-50 text-green-600' : 'hover:bg-orange-50 text-orange-600'}`}
                            title={user.status === 'suspended' ? 'Activate' : 'Suspend'}>
                            {user.status === 'suspended' ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                          </button>
                          {user.role === 'seller' && (
                            <button onClick={() => { setGrantTarget(user); setGrantDays(30); }}
                              className="p-2 rounded-lg hover:bg-purple-50 text-purple-600 transition-colors" title="Manage Access">
                              <KeyRound className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => deleteUser(user.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No users found</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ── TAB: SELLER ACCESS ─────────────────────────────────────────────── */}
      {tab === 'sellers' && (
        <>
          {/* Summary row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Sellers',   value: sellers.length,                                                          color: 'bg-blue-50 text-blue-600',   icon: Building2 },
              { label: 'Admin Granted',   value: sellers.filter(s => sellerAccessStatus(s) === 'admin-granted').length,   color: 'bg-purple-50 text-purple-600', icon: Key },
              { label: 'Paid Plans',      value: sellers.filter(s => sellerAccessStatus(s) === 'paid').length,            color: 'bg-green-50 text-green-600',  icon: CheckCircle },
              { label: 'No / Expired',    value: sellers.filter(s => ['none','expired'].includes(sellerAccessStatus(s))).length, color: 'bg-red-50 text-red-600', icon: AlertTriangle },
            ].map(s => (
              <div key={s.label} className="card p-4">
                <div className={`w-9 h-9 rounded-xl ${s.color} flex items-center justify-center mb-2`}>
                  <s.icon className="w-4 h-4" />
                </div>
                <p className="text-2xl font-black text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Seller cards */}
          <div className="space-y-3">
            {sellers.length === 0 && (
              <div className="card p-12 text-center text-gray-400">
                <Building2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No sellers registered yet</p>
              </div>
            )}
            {sellers.map(seller => {
              const st        = sellerAccessStatus(seller);
              const propCount = houses.filter(h => h.sellerId === seller.id).length;
              const left      = daysLeft(seller.planExpiry);
              return (
                <div key={seller.id}
                  className={`card p-5 border-l-4 ${st === 'admin-granted' ? 'border-l-purple-500' : st === 'paid' ? 'border-l-green-500' : 'border-l-red-400'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Avatar + info */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <UserAvatar user={seller} size="w-11 h-11" rounded="rounded-full" />
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900">{seller.name}</p>
                        <p className="text-xs text-gray-500 truncate">{seller.email}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{propCount} propert{propCount === 1 ? 'y' : 'ies'} listed · Joined {seller.joined}</p>
                      </div>
                    </div>

                    {/* Access status */}
                    <div className="flex flex-col gap-1 sm:items-end flex-shrink-0">
                      <span className={`badge ${accessColor[st]}`}>
                        {st === 'admin-granted' && <Key className="w-3 h-3 mr-1" />}
                        {st === 'paid'          && <CheckCircle className="w-3 h-3 mr-1" />}
                        {(st === 'none' || st === 'expired') && <XCircle className="w-3 h-3 mr-1" />}
                        {accessLabel[st]}
                      </span>
                      {seller.planExpiry && st !== 'none' && (
                        <p className={`text-xs font-medium ${left <= 7 ? 'text-red-500' : 'text-gray-500'}`}>
                          {left > 0 ? `${left} days left` : 'Expired'} · {seller.planExpiry}
                        </p>
                      )}
                      {seller.adminGranted && seller.adminGrantedAt && (
                        <p className="text-xs text-purple-500">Granted by admin on {seller.adminGrantedAt}</p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 flex-shrink-0">
                      {(st === 'none' || st === 'expired') && (
                        <button onClick={() => { setGrantTarget(seller); setGrantDays(30); }}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors">
                          <Key className="w-4 h-4" /> Grant Access
                        </button>
                      )}
                      {st === 'admin-granted' && (
                        <>
                          <button onClick={() => { setGrantTarget(seller); setGrantDays(30); }}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 text-purple-700 text-sm font-semibold hover:bg-purple-100 transition-colors border border-purple-200">
                            <CalendarCheck className="w-4 h-4" /> Extend
                          </button>
                          <button onClick={() => revokeSellerAccess(seller.id)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition-colors border border-red-200">
                            <XCircle className="w-4 h-4" /> Revoke
                          </button>
                        </>
                      )}
                      {st === 'paid' && (
                        <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-50 text-green-700 text-sm font-semibold border border-green-200">
                          <CheckCircle className="w-4 h-4" /> Active Paid Plan
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── Grant Access Modal ─────────────────────────────────────────────── */}
      {grantTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Key className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-black text-gray-900 text-lg">Grant Seller Access</h2>
                  <p className="text-xs text-gray-500">Allow seller to upload properties</p>
                </div>
              </div>
              <button onClick={() => setGrantTarget(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Seller info */}
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl mb-5">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                {grantTarget.avatar}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{grantTarget.name}</p>
                <p className="text-xs text-gray-500">{grantTarget.email}</p>
              </div>
            </div>

            {/* Duration picker */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Access Duration</label>
              <div className="grid grid-cols-3 gap-2">
                {GRANT_DURATIONS.map(d => (
                  <button key={d.days} type="button" onClick={() => setGrantDays(d.days)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-semibold border-2 transition-all
                      ${grantDays === d.days ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Expiry preview */}
            <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 mb-5">
              <CalendarCheck className="w-4 h-4 text-purple-500 flex-shrink-0" />
              <p className="text-sm text-purple-700">
                Access will expire on{' '}
                <span className="font-bold">
                  {(() => {
                    const d = new Date();
                    d.setDate(d.getDate() + grantDays);
                    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                  })()}
                </span>
              </p>
            </div>

            {/* Note */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Note (optional)</label>
              <textarea className="input resize-none" rows={2}
                placeholder="e.g. Approved for trial period..."
                value={grantNote} onChange={e => setGrantNote(e.target.value)} />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setGrantTarget(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleGrant}
                className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md">
                <Key className="w-4 h-4" /> Grant Access
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit User Modal ────────────────────────────────────────────────── */}
      {editUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-black text-gray-900 text-lg">Edit User</h2>
              <button onClick={() => setEditUser(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input className="input" value={editForm.name}
                  onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                <input className="input" value={editForm.email}
                  onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
                <select className="input" value={editForm.role}
                  onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}>
                  <option value="customer">Customer</option>
                  <option value="seller">Seller</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditUser(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={saveEdit} className="btn-primary flex-1 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
