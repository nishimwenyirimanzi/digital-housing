import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, Shield, Star, Users, Building2, TrendingUp, ArrowRight, MapPin, CheckCircle, X, Menu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import HouseCard from '../components/HouseCard';

export default function Landing() {
  const { houses } = useApp();
  const featured = houses.filter(h => h.featured).slice(0, 3);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType]   = useState('all');
  const [showResults, setShowResults] = useState(false);
  const [mobileMenu, setMobileMenu]   = useState(false);

  const searchResults = searchQuery.trim().length > 1
    ? houses.filter(h =>
        h.status === 'available' &&
        (h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
         h.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
         h.category.toLowerCase().includes(searchQuery.toLowerCase())) &&
        (searchType === 'all' || h.type === searchType)
      ).slice(0, 5)
    : [];

  return (
    <div className="min-h-screen bg-white">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <Home className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <span className="font-bold text-base sm:text-xl">Digital<span className="text-primary-600">Housing</span></span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#features" className="hover:text-primary-600 transition-colors">Features</a>
            <a href="#listings" className="hover:text-primary-600 transition-colors">Listings</a>
            <a href="#pricing"  className="hover:text-primary-600 transition-colors">Pricing</a>
          </div>

          {/* Desktop buttons */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/login"    className="btn-secondary py-2 px-4 text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary  py-2 px-4 text-sm">Get Started</Link>
            <Link to="/admin-login"
              className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600 border border-red-300 hover:border-red-400 px-3 py-2 rounded-xl transition-colors">
              <Shield className="w-3.5 h-3.5" /> Admin
            </Link>
          </div>

          {/* Mobile: compact buttons + hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <Link to="/login"    className="text-xs font-semibold text-primary-600 border border-primary-300 px-3 py-1.5 rounded-lg">Sign In</Link>
            <Link to="/register" className="text-xs font-semibold bg-primary-600 text-white px-3 py-1.5 rounded-lg">Join</Link>
            <button onClick={() => setMobileMenu(!mobileMenu)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-2 shadow-lg">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600">Features</a>
            <a href="#listings" onClick={() => setMobileMenu(false)} className="block py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600">Listings</a>
            <a href="#pricing"  onClick={() => setMobileMenu(false)} className="block py-2.5 text-sm font-medium text-gray-700 hover:text-primary-600">Pricing</a>
            <div className="pt-2 border-t border-gray-100">
              <Link to="/admin-login" onClick={() => setMobileMenu(false)}
                className="flex items-center gap-2 py-2.5 text-sm font-semibold text-red-500">
                <Shield className="w-4 h-4" /> Admin Login
              </Link>
            </div>
          </div>
        )}
      </nav>

      {showResults && <div className="fixed inset-0 z-40" onClick={() => setShowResults(false)} />}

      {/* ── Hero ── */}
      <section className="pt-20 sm:pt-24 pb-12 sm:pb-20 bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-10 left-5 w-48 sm:w-72 h-48 sm:h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-5 right-5 w-56 sm:w-96 h-56 sm:h-96 bg-yellow-400 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <span className="badge bg-white/20 text-white mb-4 sm:mb-6 inline-flex text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">
              <Star className="w-3.5 h-3.5 mr-1.5 text-yellow-400" /> #1 Digital Housing Platform
            </span>

            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-white mb-4 sm:mb-6 leading-tight">
              Find Your <span className="text-yellow-400">Dream Home</span> Online
            </h1>

            <p className="text-sm sm:text-xl text-blue-100 mb-6 sm:mb-8 max-w-2xl mx-auto px-2">
              Browse thousands of properties for rent and sale. Connect with verified sellers from anywhere.
            </p>

            {/* Search bar */}
            <div className="max-w-2xl mx-auto mb-6 sm:mb-8 relative px-0">
              <div className="flex bg-white rounded-2xl shadow-2xl overflow-hidden">
                <select value={searchType} onChange={e => setSearchType(e.target.value)}
                  className="px-2 sm:px-4 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700 border-r border-gray-200 bg-gray-50 focus:outline-none cursor-pointer flex-shrink-0">
                  <option value="all">All</option>
                  <option value="rent">Rent</option>
                  <option value="sale">Sale</option>
                </select>
                <div className="flex-1 relative min-w-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text"
                    placeholder="Search city or property..."
                    value={searchQuery}
                    onChange={e => { setSearchQuery(e.target.value); setShowResults(true); }}
                    onFocus={() => setShowResults(true)}
                    className="w-full pl-9 pr-2 py-3 sm:py-4 text-gray-900 focus:outline-none text-xs sm:text-sm" />
                </div>
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setShowResults(false); }}
                    className="px-2 text-gray-400 hover:text-gray-600 flex-shrink-0">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-6 font-semibold text-xs sm:text-sm transition-colors flex-shrink-0">
                  <Search className="w-4 h-4 sm:hidden" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>

              {/* Search results dropdown */}
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500">{searchResults.length} properties found</p>
                  </div>
                  {searchResults.map(h => (
                    <Link key={h.id} to="/login"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                      <img src={h.photos?.[0]} alt={h.title} className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0 text-left">
                        <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">{h.title}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{h.location}</p>
                      </div>
                      <p className="font-bold text-blue-600 text-xs sm:text-sm flex-shrink-0">
                        ${h.price.toLocaleString()}{h.type === 'rent' ? '/mo' : ''}
                      </p>
                    </Link>
                  ))}
                  <div className="px-4 py-3 bg-gray-50 text-center">
                    <Link to="/login" className="text-xs font-semibold text-blue-600 hover:underline">
                      Sign in to see all results →
                    </Link>
                  </div>
                </div>
              )}
              {showResults && searchQuery.trim().length > 1 && searchResults.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 px-4 py-5 text-center z-50">
                  <p className="text-gray-500 text-sm">No properties found for "{searchQuery}"</p>
                  <Link to="/register" className="text-xs text-blue-600 font-semibold hover:underline mt-1 block">Create an account to browse all listings</Link>
                </div>
              )}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center px-4 sm:px-0">
              <Link to="/register"
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-sm sm:text-lg py-3 sm:py-4 px-6 sm:px-8 rounded-xl transition-all shadow-lg flex items-center gap-2 justify-center">
                Start Browsing <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
              <Link to="/register?role=seller"
                className="bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-lg py-3 sm:py-4 px-6 sm:px-8 rounded-xl border border-white/30 transition-all flex items-center gap-2 justify-center">
                List Your Property
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mt-10 sm:mt-16">
            {[
              { label: 'Properties Listed', value: '10,000+', icon: Building2 },
              { label: 'Happy Customers',   value: '50,000+', icon: Users },
              { label: 'Cities Covered',    value: '200+',    icon: MapPin },
              { label: 'Successful Deals',  value: '25,000+', icon: TrendingUp },
            ].map(stat => (
              <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 sm:p-5 text-center border border-white/20">
                <stat.icon className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-xl sm:text-3xl font-black text-white">{stat.value}</p>
                <p className="text-primary-200 text-xs sm:text-sm mt-0.5 sm:mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-14">
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900 mb-3 sm:mb-4">
              Why Choose <span className="text-primary-600">DigitalHousing?</span>
            </h2>
            <p className="text-gray-500 text-sm sm:text-lg max-w-2xl mx-auto">Everything you need to find, rent, or buy your perfect property</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
            {[
              { icon: Search,    title: 'Smart Search',         desc: 'Filter by type, category, price, location and more.',          color: 'bg-blue-50 text-blue-600' },
              { icon: Shield,    title: 'Verified Sellers',     desc: 'All sellers are verified and pay for access.',                  color: 'bg-green-50 text-green-600' },
              { icon: Star,      title: 'Premium Listings',     desc: 'Featured properties with detailed photos and descriptions.',    color: 'bg-yellow-50 text-yellow-600' },
              { icon: Users,     title: 'Direct Communication', desc: 'Message sellers directly. No middlemen, no hidden fees.',       color: 'bg-purple-50 text-purple-600' },
              { icon: Building2, title: 'All Categories',       desc: 'Apartments, houses, and budget options for rent or sale.',      color: 'bg-red-50 text-red-600' },
              { icon: TrendingUp,title: 'Market Insights',      desc: 'Stay updated with the latest property trends and pricing.',     color: 'bg-indigo-50 text-indigo-600' },
            ].map(f => (
              <div key={f.title} className="card p-5 sm:p-6 flex items-start gap-4 sm:block">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${f.color} flex items-center justify-center flex-shrink-0 sm:mb-4`}>
                  <f.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg mb-1 sm:mb-2">{f.title}</h3>
                  <p className="text-gray-500 text-sm">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Listings ── */}
      <section id="listings" className="py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6 sm:mb-12">
            <div>
              <h2 className="text-2xl sm:text-4xl font-black text-gray-900 mb-1 sm:mb-2">
                Featured <span className="text-primary-600">Properties</span>
              </h2>
              <p className="text-gray-500 text-sm sm:text-base">Hand-picked premium listings</p>
            </div>
            <Link to="/login" className="btn-primary hidden md:flex items-center gap-2 text-sm py-2 px-4">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {featured.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No featured properties yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
              {featured.map(house => <HouseCard key={house.id} house={house} />)}
            </div>
          )}
          <div className="text-center mt-6 md:hidden">
            <Link to="/login" className="btn-primary">View All Properties</Link>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-12 sm:py-20 bg-gradient-to-br from-gray-900 to-primary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-14">
            <h2 className="text-2xl sm:text-4xl font-black text-white mb-3 sm:mb-4">
              Seller <span className="text-yellow-400">Plans</span>
            </h2>
            <p className="text-primary-200 text-sm sm:text-lg">Choose a plan to start listing your properties</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 max-w-4xl mx-auto">
            {[
              { name: 'Weekly',  price: '$9.99',   period: '/week',  features: ['Up to 5 listings', 'Basic analytics', 'Customer messaging'],                              popular: false },
              { name: 'Monthly', price: '$29.99',  period: '/month', features: ['Unlimited listings', 'Advanced analytics', 'Priority support', 'Featured listings'],      popular: true  },
              { name: 'Yearly',  price: '$199.99', period: '/year',  features: ['Everything in Monthly', 'Premium badge', 'Top search ranking', 'Dedicated support'],     popular: false },
            ].map(plan => (
              <div key={plan.name}
                className={`rounded-2xl p-6 sm:p-8 ${plan.popular ? 'bg-primary-600 ring-4 ring-yellow-400 sm:scale-105' : 'bg-white/10 border border-white/20'}`}>
                {plan.popular && <span className="badge bg-yellow-400 text-gray-900 mb-3 sm:mb-4 inline-block">Most Popular</span>}
                <h3 className="text-xl sm:text-2xl font-black text-white mb-2">{plan.name}</h3>
                <div className="mb-4 sm:mb-6">
                  <span className="text-3xl sm:text-4xl font-black text-white">{plan.price}</span>
                  <span className="text-primary-200 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-white/90 text-sm">
                      <CheckCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Link to="/register?role=seller"
                  className={`block text-center font-semibold py-3 rounded-xl transition-all text-sm sm:text-base
                    ${plan.popular ? 'bg-white text-primary-600 hover:bg-gray-100' : 'bg-white/20 text-white hover:bg-white/30 border border-white/30'}`}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-12 sm:py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-4xl font-black text-white mb-3 sm:mb-4">Ready to Find Your Home?</h2>
          <p className="text-primary-100 text-sm sm:text-lg mb-6 sm:mb-8">
            Join thousands of happy customers who found their dream home on DigitalHousing
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link to="/register"
              className="bg-white text-primary-600 font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl hover:bg-gray-100 transition-all text-sm sm:text-lg">
              Create Free Account
            </Link>
            <Link to="/login"
              className="bg-primary-700 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl hover:bg-primary-800 transition-all text-sm sm:text-lg border border-primary-500">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Home className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">DigitalHousing</span>
          </div>
          <p className="text-xs sm:text-sm text-center">© 2025 DigitalHousing. All rights reserved.</p>
          <div className="flex gap-5 text-xs sm:text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
