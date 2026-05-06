import { useState, useRef } from 'react';
import {
  User, Mail, Lock, Phone, FileText, Save, CheckCircle,
  Eye, EyeOff, Camera, AlertCircle, Shield, Calendar,
  Building2, Upload, X, ImagePlus, Trash2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const AVATAR_COLORS = [
  { bg: 'bg-blue-500',   ring: 'ring-blue-400',   hex: '#3b82f6' },
  { bg: 'bg-green-500',  ring: 'ring-green-400',  hex: '#22c55e' },
  { bg: 'bg-purple-500', ring: 'ring-purple-400', hex: '#a855f7' },
  { bg: 'bg-red-500',    ring: 'ring-red-400',    hex: '#ef4444' },
  { bg: 'bg-orange-500', ring: 'ring-orange-400', hex: '#f97316' },
  { bg: 'bg-pink-500',   ring: 'ring-pink-400',   hex: '#ec4899' },
  { bg: 'bg-teal-500',   ring: 'ring-teal-400',   hex: '#14b8a6' },
  { bg: 'bg-yellow-500', ring: 'ring-yellow-400', hex: '#eab308' },
  { bg: 'bg-indigo-500', ring: 'ring-indigo-400', hex: '#6366f1' },
  { bg: 'bg-gray-600',   ring: 'ring-gray-400',   hex: '#4b5563' },
];

const roleConfig = {
  admin:    { label: 'Administrator', badge: 'bg-red-100 text-red-700' },
  seller:   { label: 'Seller',        badge: 'bg-blue-100 text-blue-700' },
  customer: { label: 'Customer',      badge: 'bg-green-100 text-green-700' },
};

export default function ProfilePage() {
  const { currentUser, users, updateUser } = useApp();
  const liveUser = users.find(u => u.id === currentUser.id) || currentUser;

  const [form, setForm] = useState({
    name:        liveUser.name        || '',
    email:       liveUser.email       || '',
    phone:       liveUser.phone       || '',
    bio:         liveUser.bio         || '',
    avatarColor: liveUser.avatarColor || AVATAR_COLORS[0].hex,
  });

  // Image upload state
  const [avatarImg, setAvatarImg]     = useState(liveUser.avatarImg || null);
  const [imgError, setImgError]       = useState('');
  const [dragOver, setDragOver]       = useState(false);
  const fileInputRef                  = useRef(null);

  const [passwords, setPasswords]         = useState({ current: '', newPass: '', confirm: '' });
  const [showCurrent, setShowCurrent]     = useState(false);
  const [showNew, setShowNew]             = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [profileSaved, setProfileSaved]   = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [profileError, setProfileError]   = useState('');
  const [passwordError, setPasswordError] = useState('');

  const rc = roleConfig[liveUser.role] || roleConfig.customer;

  // ── Image handling ────────────────────────────────────────────────────────
  const processFile = (file) => {
    setImgError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImgError('Please select an image file (JPG, PNG, GIF, WebP)');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setImgError('Image must be smaller than 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setAvatarImg(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => processFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFile(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setAvatarImg(null);
    setImgError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Profile save ──────────────────────────────────────────────────────────
  const handleProfileSave = (e) => {
    e.preventDefault();
    setProfileError('');
    if (!form.name.trim()) { setProfileError('Name cannot be empty'); return; }
    if (!form.email.includes('@')) { setProfileError('Enter a valid email address'); return; }
    const emailTaken = users.find(u => u.email === form.email && u.id !== liveUser.id);
    if (emailTaken) { setProfileError('This email is already used by another account'); return; }

    updateUser(liveUser.id, {
      name:        form.name.trim(),
      email:       form.email.trim(),
      phone:       form.phone.trim(),
      bio:         form.bio.trim(),
      avatar:      form.name.trim().slice(0, 2).toUpperCase(),
      avatarColor: form.avatarColor,
      avatarImg:   avatarImg,   // base64 string or null
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  // ── Password save ─────────────────────────────────────────────────────────
  const handlePasswordSave = (e) => {
    e.preventDefault();
    setPasswordError('');
    if (liveUser.password && passwords.current !== liveUser.password) {
      setPasswordError('Current password is incorrect'); return;
    }
    if (passwords.newPass.length < 6) {
      setPasswordError('New password must be at least 6 characters'); return;
    }
    if (passwords.newPass !== passwords.confirm) {
      setPasswordError('Passwords do not match'); return;
    }
    updateUser(liveUser.id, { password: passwords.newPass });
    setPasswords({ current: '', newPass: '', confirm: '' });
    setPasswordSaved(true);
    setTimeout(() => setPasswordSaved(false), 3000);
  };

  const strength = passwords.newPass.length === 0 ? 0
    : passwords.newPass.length < 6 ? 1
    : passwords.newPass.length < 9 ? 2
    : passwords.newPass.length < 12 ? 3 : 4;
  const strengthLabel = ['', 'Too short', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['', 'bg-red-400', 'bg-yellow-400', 'bg-blue-400', 'bg-green-500'];

  // ── Avatar preview (image takes priority over color) ──────────────────────
  const AvatarPreview = ({ size = 'w-20 h-20', text = 'text-2xl' }) => (
    avatarImg
      ? <img src={avatarImg} alt="avatar"
          className={`${size} rounded-2xl object-cover shadow-lg`} />
      : <div className={`${size} rounded-2xl flex items-center justify-center text-white ${text} font-black shadow-lg`}
          style={{ backgroundColor: form.avatarColor }}>
          {form.name.slice(0, 2).toUpperCase() || liveUser.avatar}
        </div>
  );

  return (
    <div className="max-w-3xl space-y-6">

      {/* ── Profile Header ── */}
      <div className="card p-6">
        <div className="flex items-start gap-5 flex-wrap">
          <AvatarPreview />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h2 className="text-xl font-black text-gray-900">{liveUser.name}</h2>
              <span className={`badge ${rc.badge}`}>{rc.label}</span>
              {liveUser.status === 'suspended' && (
                <span className="badge bg-red-100 text-red-700">Suspended</span>
              )}
            </div>
            <p className="text-gray-500 text-sm mb-2">{liveUser.email}</p>
            {liveUser.bio && <p className="text-gray-600 text-sm italic mb-3">"{liveUser.bio}"</p>}
            <div className="flex flex-wrap gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Joined {liveUser.joined}</span>
              {liveUser.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {liveUser.phone}</span>}
              {liveUser.role === 'seller' && liveUser.plan && (
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {liveUser.plan} plan · expires {liveUser.planExpiry}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Profile Photo Upload ── */}
      <div className="card p-6">
        <h3 className="font-black text-gray-900 text-lg mb-5 flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary-600" /> Profile Photo
        </h3>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Current avatar large preview */}
          <div className="flex flex-col items-center gap-3 flex-shrink-0">
            {avatarImg
              ? <img src={avatarImg} alt="profile"
                  className="w-28 h-28 rounded-2xl object-cover shadow-lg border-4 border-white ring-2 ring-primary-200" />
              : <div className="w-28 h-28 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg border-4 border-white ring-2 ring-primary-200"
                  style={{ backgroundColor: form.avatarColor }}>
                  {form.name.slice(0, 2).toUpperCase() || liveUser.avatar}
                </div>
            }
            {avatarImg && (
              <button type="button" onClick={removeImage}
                className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                <Trash2 className="w-3.5 h-3.5" /> Remove photo
              </button>
            )}
          </div>

          {/* Upload area */}
          <div className="flex-1 min-w-0">
            {imgError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl mb-3 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />{imgError}
              </div>
            )}

            {/* Drag & drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
                ${dragOver
                  ? 'border-primary-500 bg-primary-50 scale-[1.01]'
                  : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}>
              <div className="flex flex-col items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors
                  ${dragOver ? 'bg-primary-100' : 'bg-gray-100'}`}>
                  <ImagePlus className={`w-6 h-6 ${dragOver ? 'text-primary-600' : 'text-gray-400'}`} />
                </div>
                <div>
                  <p className="font-semibold text-gray-700 text-sm">
                    {dragOver ? 'Drop your image here' : 'Click to upload or drag & drop'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG, GIF, WebP · Max 2 MB</p>
                </div>
                <button type="button"
                  className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-colors">
                  <Upload className="w-4 h-4" /> Choose Photo
                </button>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            <p className="text-xs text-gray-400 mt-3">
              Your photo will be shown on your profile, in messages, and across the platform.
              If no photo is uploaded, your initials with the selected color will be used.
            </p>

            {/* Color picker (fallback when no image) */}
            {!avatarImg && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-gray-600 mb-2">Or choose an avatar color:</p>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_COLORS.map(c => (
                    <button key={c.hex} type="button"
                      onClick={() => setForm(p => ({ ...p, avatarColor: c.hex }))}
                      className={`w-7 h-7 rounded-full ${c.bg} transition-all hover:scale-110
                        ${form.avatarColor === c.hex ? `ring-2 ring-offset-2 ${c.ring} scale-110` : ''}`} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Edit Profile ── */}
      <div className="card p-6">
        <h3 className="font-black text-gray-900 text-lg mb-5 flex items-center gap-2">
          <User className="w-5 h-5 text-primary-600" /> Edit Profile
        </h3>

        {profileError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />{profileError}
          </div>
        )}
        {profileSaved && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm">
            <CheckCircle className="w-4 h-4 flex-shrink-0" /> Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input className="input pl-10" placeholder="Your full name"
                  value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" className="input pl-10" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className="input pl-10" placeholder="+250 7XX XXX XXX"
                value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Bio</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea className="input pl-10 resize-none" rows={3}
                placeholder="Tell us a little about yourself..."
                value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary flex items-center gap-2 px-8">
              <Save className="w-4 h-4" /> Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* ── Change Password ── */}
      <div className="card p-6">
        <h3 className="font-black text-gray-900 text-lg mb-5 flex items-center gap-2">
          <Lock className="w-5 h-5 text-primary-600" /> Change Password
        </h3>

        {passwordError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />{passwordError}
          </div>
        )}
        {passwordSaved && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm">
            <CheckCircle className="w-4 h-4 flex-shrink-0" /> Password changed successfully!
          </div>
        )}

        <form onSubmit={handlePasswordSave} className="space-y-4">
          {liveUser.password && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showCurrent ? 'text' : 'password'} className="input pl-10 pr-12"
                  placeholder="Enter current password"
                  value={passwords.current}
                  onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} required />
                <button type="button" onClick={() => setShowCurrent(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showNew ? 'text' : 'password'} className="input pl-10 pr-12"
                  placeholder="Min. 6 characters"
                  value={passwords.newPass}
                  onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))} required />
                <button type="button" onClick={() => setShowNew(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showConfirm ? 'text' : 'password'} className="input pl-10 pr-12"
                  placeholder="Repeat new password"
                  value={passwords.confirm}
                  onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} required />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {passwords.newPass && (
            <div>
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${strength >= i ? strengthColor[strength] : 'bg-gray-200'}`} />
                ))}
              </div>
              <p className="text-xs text-gray-400">{strengthLabel[strength]}</p>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" className="btn-primary flex items-center gap-2 px-8">
              <Shield className="w-4 h-4" /> Update Password
            </button>
          </div>
        </form>
      </div>

      {/* ── Account Info ── */}
      <div className="card p-6">
        <h3 className="font-black text-gray-900 text-lg mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary-600" /> Account Information
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { label: 'Account ID',   value: `#${liveUser.id}` },
            { label: 'Role',         value: rc.label },
            { label: 'Status',       value: liveUser.status || 'Active' },
            { label: 'Member Since', value: liveUser.joined },
            ...(liveUser.role === 'seller' ? [
              { label: 'Current Plan', value: liveUser.plan ? liveUser.plan.charAt(0).toUpperCase() + liveUser.plan.slice(1) : 'No plan' },
              { label: 'Plan Expires', value: liveUser.planExpiry || '—' },
            ] : []),
          ].map(item => (
            <div key={item.label} className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs text-gray-400 font-medium mb-1">{item.label}</p>
              <p className="font-semibold text-gray-900 text-sm capitalize">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
