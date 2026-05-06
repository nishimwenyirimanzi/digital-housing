import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Home, MapPin, Bed, Bath, Maximize, Star, ArrowRight,
  Phone, Mail, MessageSquare, Send, Building2, Users, TrendingUp,
  CheckCircle, Shield, Clock, Heart, ChevronRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CustomerHome() {
  const { houses, users, currentUser, sendMessage } = useApp();

  const [contactForm, setContactForm] = useState({ subject: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [heroSearch, setHeroSearch] = useState('');
  const [heroType, setHeroType] = useState('all');

  const available   = houses.filter(h => h.status === 'available');
  const featured    = available.filter(h => h.featured).slice(0, 3);
  const forRent     = available.filter(h => h.type === 'rent').length;
  const forSale     = available.filter(h => h.type === 'sale').length;
  const sellers     = users.filter(u => u.role === 'seller').length;

  // Hero search filter
  const heroResults = heroSearch.trim().length > 1
    ? available.filter(h =>
        (h.title.toLowerCase().includes(heroSearch.toLowerCase()) ||
         h.location.toLowerCase().includes(heroSearch.toLowerCase())) &&
        (heroType === 'all' || h.type === heroType)
      ).slice(0, 4)
    : [];

  // Send contact message to admin
  const handleContact = (e) => {
    e.preventDefault();
    const admin = users.find(u => u.role === 'admin');
    if (!admin) return;
    sendMessage({
      to: admin.id,
      toName: admin.name,
      text: `[${contactForm.subject}] ${contactForm.message}`,
      houseId: null,
      houseTitle: '',
    });
    setContactSent(true);
    setContactForm({ subject: '', message: '' });
    setTimeout(() => setContactSent(false), 4000);
  };

  return (
    <div className="space-y-0 -m-6">

      {/* ── Hero Banner ─────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-gray-900 via-primary-900 to-primary-700 px-6 py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-10 w-80 h-80 bg-yellow-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 bg-white/15 text-white text-xs font-semibold px-4 py-2 rounded-full mb-5 border border-white/20">
            <Star className="w-3.5 h-3.5 text-yellow-400" /> Welcome back, {currentUser.name.split(' ')[0]}!
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
            Find Your <span className="text-yellow-400">Perfect Home</span>
          </h1>
          <p className="text-blue-100 text-lg mb-8">
            Browse {available.length} available properties across hundreds of locations
          </p>

          {/* Search bar */}
          <div className="relative max-w-2xl mx-auto">
            <div className="flex bg-white rounded-2xl shadow-2xl overflow-hidden">
              <select value={heroType} onChange={e => setHeroType(e.target.value)}
                className="px-4 py-4 text-sm font-semibold text-gray-700 border-r border-gray-200 bg-gray-50 focus:outline-none cursor-pointer">
                <option value="all">All</option>
                <option value="rent">Rent</option>
                <option value="sale">Sale</option>
              </select>
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search by city, name, or category..."
                  value={heroSearch} onChange={e => setHeroSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-4 text-sm text-gray-900 focus:outline-none" />
              </div>
              <Link to="/customer/listings"
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 font-semibold text-sm transition-colors flex items-center gap-2">
                <Search className="w-4 h-4" />
              </Link>
            </div>

            {/* Inline results */}
            {heroResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-30">
                {heroResults.map(h => (
                  <Link key={h.id} to="/customer/listings"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                    <img src={h.photos?.[0]} alt={h.title} className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-semibold text-gray-900 text-sm truncate">{h.title}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{h.location}</p>
                    </div>
                    <p className="font-bold text-primary-600 text-sm flex-shrink-0">
                      ${h.price.toLocaleString()}{h.type === 'rent' ? '/mo' : ''}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick type pills */}
          <div className="flex items-center justify-center gap-3 mt-5 flex-wrap">
            {[
              { label: `${forRent} For Rent`, to: '/customer/listings', color: 'bg-blue-500/20 text-blue-100 border-blue-400/30' },
              { label: `${forSale} For Sale`, to: '/customer/listings', color: 'bg-green-500/20 text-green-100 border-green-400/30' },
              { label: 'Apartments', to: '/customer/listings', color: 'bg-purple-500/20 text-purple-100 border-purple-400/30' },
              { label: 'Houses', to: '/customer/listings', color: 'bg-yellow-500/20 text-yellow-100 border-yellow-400/30' },
            ].map(p => (
              <Link key={p.label} to={p.to}
                className={`text-xs font-semibold px-4 py-2 rounded-full border transition-all hover:scale-105 ${p.color}`}>
                {p.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats Bar ───────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100 px-6 py-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Available Properties', value: available.length, icon: Building2, color: 'text-primary-600' },
            { label: 'For Rent',             value: forRent,          icon: Home,      color: 'text-blue-600' },
            { label: 'For Sale',             value: forSale,          icon: TrendingUp, color: 'text-green-600' },
            { label: 'Active Sellers',       value: sellers,          icon: Users,     color: 'text-purple-600' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <s.icon className={`w-7 h-7 mx-auto mb-1 ${s.color}`} />
              <p className="text-2xl font-black text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Featured Listings ────────────────────────────────────────────── */}
      <section className="px-6 py-10 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h2 className="text-2xl font-black text-gray-900">Featured <span className="text-primary-600">Properties</span></h2>
              <p className="text-gray-500 text-sm mt-1">Hand-picked premium listings</p>
            </div>
            <Link to="/customer/listings" className="flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {featured.length === 0 && (
              <div className="col-span-3 text-center py-10 text-gray-400">
                <Building2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>No featured properties yet</p>
              </div>
            )}
            {featured.map(h => (
              <Link key={h.id} to="/customer/listings"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                <div className="relative h-44 overflow-hidden">
                  <img src={h.photos?.[0]} alt={h.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span className={`badge text-xs ${h.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                      {h.type === 'rent' ? 'For Rent' : 'For Sale'}
                    </span>
                    <span className="badge bg-white text-gray-700 text-xs">{h.category}</span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <span className="badge bg-yellow-500 text-white text-xs flex items-center gap-1">
                      <Star className="w-3 h-3" /> Featured
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 truncate mb-1">{h.title}</h3>
                  <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
                    <MapPin className="w-3 h-3" />{h.location}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1"><Bed className="w-3 h-3" />{h.rooms}</span>
                    <span className="flex items-center gap-1"><Bath className="w-3 h-3" />{h.bathrooms}</span>
                    <span className="flex items-center gap-1"><Maximize className="w-3 h-3" />{h.area} sqft</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-primary-600">
                      ${h.price.toLocaleString()}{h.type === 'rent' ? '/mo' : ''}
                    </span>
                    <span className="text-xs text-primary-600 font-semibold flex items-center gap-1">
                      View <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ────────────────────────────────────────────────── */}
      <section className="px-6 py-10 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-gray-900 mb-2">Why <span className="text-primary-600">DigitalHousing?</span></h2>
            <p className="text-gray-500 text-sm">Everything you need to find your perfect home</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Shield,       title: 'Verified Sellers',    desc: 'All sellers are verified and pay for platform access.',          color: 'bg-green-50 text-green-600' },
              { icon: Search,       title: 'Smart Search',        desc: 'Filter by type, category, price, and location instantly.',       color: 'bg-blue-50 text-blue-600' },
              { icon: MessageSquare,title: 'Direct Messaging',    desc: 'Chat directly with sellers and admin support anytime.',          color: 'bg-purple-50 text-purple-600' },
              { icon: Heart,        title: 'Best Prices',         desc: 'Competitive pricing across all property categories.',            color: 'bg-red-50 text-red-600' },
              { icon: Clock,        title: '24/7 Support',        desc: 'Our admin team is always available to help you.',                color: 'bg-orange-50 text-orange-600' },
              { icon: CheckCircle,  title: 'Easy Ordering',       desc: 'Place orders and track their status in real time.',              color: 'bg-teal-50 text-teal-600' },
            ].map(f => (
              <div key={f.title} className="flex items-start gap-4 p-5 rounded-2xl border border-gray-100 hover:shadow-sm transition-shadow">
                <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center flex-shrink-0`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm mb-1">{f.title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact Section ──────────────────────────────────────────────── */}
      <section className="px-6 py-10 bg-gray-50" id="contact">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-gray-900 mb-2">Get in <span className="text-primary-600">Touch</span></h2>
            <p className="text-gray-500 text-sm">Have a question? Our admin team will respond shortly</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact info */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl p-6 border border-gray-100">
                <h3 className="font-black text-gray-900 mb-4">Contact Information</h3>
                <div className="space-y-4">
                  {[
                    { icon: Phone,        label: 'Phone',   value: '+1 (555) 123-4567',          color: 'bg-green-50 text-green-600' },
                    { icon: Mail,         label: 'Email',   value: 'support@digitalhousing.com', color: 'bg-blue-50 text-blue-600' },
                    { icon: MapPin,       label: 'Address', value: '123 Housing St, New York, NY', color: 'bg-red-50 text-red-600' },
                    { icon: Clock,        label: 'Hours',   value: 'Mon–Fri, 9am – 6pm EST',     color: 'bg-purple-50 text-purple-600' },
                  ].map(c => (
                    <div key={c.label} className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl ${c.color} flex items-center justify-center flex-shrink-0`}>
                        <c.icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-medium">{c.label}</p>
                        <p className="text-sm font-semibold text-gray-800">{c.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social links */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100">
                <p className="font-bold text-gray-900 text-sm mb-3">Follow Us</p>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { label: 'Facebook',  cls: 'bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white' },
                    { label: 'Twitter',   cls: 'bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white' },
                    { label: 'Instagram', cls: 'bg-pink-50 text-pink-700 hover:bg-pink-600 hover:text-white' },
                    { label: 'LinkedIn',  cls: 'bg-blue-50 text-blue-800 hover:bg-blue-700 hover:text-white' },
                  ].map(s => (
                    <button key={s.label}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${s.cls}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact form */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <h3 className="font-black text-gray-900 mb-5">Send a Message to Admin</h3>

              {contactSent ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <CheckCircle className="w-14 h-14 text-green-500 mb-3" />
                  <p className="font-bold text-gray-900 text-lg">Message Sent!</p>
                  <p className="text-gray-500 text-sm mt-1">Admin will reply in your Messages inbox</p>
                  <Link to="/customer/messages" className="btn-primary mt-4 text-sm py-2 px-5 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Go to Messages
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleContact} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
                    <input className="input" value={currentUser.name} disabled
                      style={{ backgroundColor: '#f9fafb', color: '#6b7280' }} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                    <input className="input" placeholder="e.g. Question about a property"
                      value={contactForm.subject}
                      onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                    <textarea className="input resize-none" rows={4}
                      placeholder="Write your message here..."
                      value={contactForm.message}
                      onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))} required />
                  </div>
                  <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" /> Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Home className="w-4 h-4 text-white" />
                </div>
                <span className="font-black text-white">DigitalHousing</span>
              </div>
              <p className="text-xs leading-relaxed">
                Your trusted platform for finding the perfect home to rent or buy online.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <p className="font-bold text-white text-sm mb-3">Quick Links</p>
              <ul className="space-y-2 text-xs">
                {[
                  { label: 'Browse Properties', to: '/customer/listings' },
                  { label: 'My Orders',         to: '/customer/orders' },
                  { label: 'Messages',          to: '/customer/messages' },
                ].map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="hover:text-white transition-colors flex items-center gap-1">
                      <ChevronRight className="w-3 h-3" />{l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <p className="font-bold text-white text-sm mb-3">Categories</p>
              <ul className="space-y-2 text-xs">
                {['Apartments', 'Normal Houses', 'Ghetto / Budget', 'For Rent', 'For Sale'].map(c => (
                  <li key={c}>
                    <Link to="/customer/listings" className="hover:text-white transition-colors flex items-center gap-1">
                      <ChevronRight className="w-3 h-3" />{c}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <p className="font-bold text-white text-sm mb-3">Contact</p>
              <ul className="space-y-2 text-xs">
                <li className="flex items-center gap-2"><Mail className="w-3 h-3" /> support@digitalhousing.com</li>
                <li className="flex items-center gap-2"><Phone className="w-3 h-3" /> +1 (555) 123-4567</li>
                <li className="flex items-center gap-2"><MapPin className="w-3 h-3" /> New York, NY</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs">© 2025 DigitalHousing. All rights reserved.</p>
            <div className="flex gap-5 text-xs">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
