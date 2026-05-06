import { useState, useEffect, useCallback } from 'react';
import {
  Search, Filter, MapPin, Bed, Bath, Maximize, X, Send,
  Star, CheckCircle, ChevronLeft, ChevronRight, ZoomIn,
  ZoomOut, Images, Expand, User
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';

// ── Lightbox (fullscreen photo viewer) ───────────────────────────────────────
function Lightbox({ photos, startIndex, onClose }) {
  const [idx, setIdx]     = useState(startIndex);
  const [zoom, setZoom]   = useState(1);
  const [pos, setPos]     = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const prev = useCallback(() => { setIdx(i => (i - 1 + photos.length) % photos.length); setZoom(1); setPos({ x: 0, y: 0 }); }, [photos.length]);
  const next = useCallback(() => { setIdx(i => (i + 1) % photos.length); setZoom(1); setPos({ x: 0, y: 0 }); }, [photos.length]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowLeft')  prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape')     onClose();
      if (e.key === '+')          setZoom(z => Math.min(z + 0.5, 4));
      if (e.key === '-')          setZoom(z => Math.max(z - 0.5, 1));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [prev, next, onClose]);

  const handleMouseDown = (e) => {
    if (zoom <= 1) return;
    setDragging(true);
    setDragStart({ x: e.clientX - pos.x, y: e.clientY - pos.y });
  };
  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => setDragging(false);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col" onClick={onClose}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-black/80 flex-shrink-0" onClick={e => e.stopPropagation()}>
        <span className="text-white font-semibold text-sm">
          {idx + 1} / {photos.length}
        </span>
        <div className="flex items-center gap-2">
          <button onClick={() => setZoom(z => Math.max(z - 0.5, 1))}
            disabled={zoom <= 1}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-colors">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-white text-xs font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(z + 0.5, 4))}
            disabled={zoom >= 4}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-colors">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-red-500/80 text-white transition-colors ml-2">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main image */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center"
        onClick={e => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default' }}>

        <img
          src={photos[idx]}
          alt={`Photo ${idx + 1}`}
          draggable={false}
          style={{
            transform: `scale(${zoom}) translate(${pos.x / zoom}px, ${pos.y / zoom}px)`,
            transition: dragging ? 'none' : 'transform 0.2s ease',
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            userSelect: 'none',
          }}
        />

        {/* Prev / Next arrows */}
        {photos.length > 1 && (
          <>
            <button onClick={prev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-all hover:scale-110">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button onClick={next}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-all hover:scale-110">
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {photos.length > 1 && (
        <div className="flex-shrink-0 bg-black/80 px-4 py-3" onClick={e => e.stopPropagation()}>
          <div className="flex gap-2 overflow-x-auto pb-1 justify-center">
            {photos.map((src, i) => (
              <button key={i} onClick={() => { setIdx(i); setZoom(1); setPos({ x: 0, y: 0 }); }}
                className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all hover:scale-105
                  ${i === idx ? 'border-primary-400 ring-2 ring-primary-400/50' : 'border-white/20 hover:border-white/50'}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 mt-1">Use ← → keys to navigate · Scroll to zoom</p>
        </div>
      )}
    </div>
  );
}

// ── Property Card ─────────────────────────────────────────────────────────────
function PropertyCard({ house, onClick }) {
  const [imgIdx, setImgIdx] = useState(0);
  const photos = house.photos || [];

  return (
    <div className="card overflow-hidden group cursor-pointer" onClick={onClick}>
      <div className="relative overflow-hidden h-52">
        <img
          src={photos[imgIdx] || photos[0]}
          alt={house.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Photo count badge */}
        {photos.length > 1 && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
            <Images className="w-3 h-3" /> {photos.length}
          </div>
        )}

        {/* Mini thumbnail strip on card */}
        {photos.length > 1 && (
          <div className="absolute bottom-2 left-2 flex gap-1" onClick={e => e.stopPropagation()}>
            {photos.slice(0, 5).map((src, i) => (
              <button key={i} onClick={() => setImgIdx(i)}
                className={`w-7 h-7 rounded-md overflow-hidden border-2 transition-all hover:scale-110
                  ${imgIdx === i ? 'border-white' : 'border-white/40'}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {photos.length > 5 && (
              <div className="w-7 h-7 rounded-md bg-black/60 flex items-center justify-center text-white text-xs font-bold border-2 border-white/40">
                +{photos.length - 5}
              </div>
            )}
          </div>
        )}

        <div className="absolute top-2 left-2 flex gap-1">
          <span className={`badge text-xs ${house.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
            {house.type === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
          <span className="badge bg-white text-gray-700 text-xs">{house.category}</span>
        </div>
        {house.featured && (
          <div className="absolute top-2 right-2">
            <span className="badge bg-yellow-500 text-white text-xs flex items-center gap-1">
              <Star className="w-3 h-3" /> Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-900 truncate mb-1">{house.title}</h3>
        <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
          <MapPin className="w-3 h-3" />{house.location}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1"><Bed className="w-3 h-3" />{house.rooms}</span>
          <span className="flex items-center gap-1"><Bath className="w-3 h-3" />{house.bathrooms}</span>
          <span className="flex items-center gap-1"><Maximize className="w-3 h-3" />{house.area} sqft</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xl font-black text-primary-600">
            ${house.price.toLocaleString()}{house.type === 'rent' ? '/mo' : ''}
          </span>
          <button className="btn-primary text-xs py-2 px-3">View & Order</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function CustomerListings() {
  const { houses, addOrder, sendMessage, currentUser, users } = useApp();

  const [search, setSearch]               = useState('');
  const [typeFilter, setTypeFilter]       = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [maxPrice, setMaxPrice]           = useState('');
  const [showFilters, setShowFilters]     = useState(false);

  const [selectedHouse, setSelectedHouse] = useState(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen]   = useState(false);
  const [lightboxStart, setLightboxStart] = useState(0);

  const [orderMsg, setOrderMsg]   = useState('');
  const [ordered, setOrdered]     = useState(false);

  const allCategories = [...new Set(Object.values(CATEGORIES).flat())];

  const filtered = houses.filter(h => {
    if (h.status !== 'available') return false;
    const matchSearch = h.title.toLowerCase().includes(search.toLowerCase()) || h.location.toLowerCase().includes(search.toLowerCase());
    const matchType   = typeFilter === 'all' || h.type === typeFilter;
    const matchCat    = categoryFilter === 'all' || h.category === categoryFilter;
    const matchPrice  = !maxPrice || h.price <= Number(maxPrice);
    return matchSearch && matchType && matchCat && matchPrice;
  });

  const openModal = (house) => {
    setSelectedHouse(house);
    setActivePhotoIdx(0);
    setOrdered(false);
    setOrderMsg('');
  };

  const closeModal = () => {
    setSelectedHouse(null);
    setLightboxOpen(false);
    setOrdered(false);
    setOrderMsg('');
  };

  const openLightbox = (idx) => {
    setLightboxStart(idx);
    setLightboxOpen(true);
  };

  const handleOrder = () => {
    addOrder({
      houseId: selectedHouse.id,
      houseTitle: selectedHouse.title,
      sellerId: selectedHouse.sellerId,
      sellerName: selectedHouse.sellerName,
      message: orderMsg,
    });
    sendMessage({
      to: selectedHouse.sellerId,
      toName: selectedHouse.sellerName,
      houseId: selectedHouse.id,
      houseTitle: selectedHouse.title,
      text: orderMsg || `I'm interested in "${selectedHouse.title}"`,
    });
    setOrdered(true);
  };

  const photos = selectedHouse?.photos || [];
  const seller = selectedHouse ? users.find(u => u.id === selectedHouse.sellerId) : null;

  return (
    <div className="space-y-5">

      {/* Lightbox */}
      {lightboxOpen && selectedHouse && (
        <Lightbox
          photos={photos}
          startIndex={lightboxStart}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {/* Search & Filters */}
      <div className="card p-4 space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input className="input pl-10" placeholder="Search by title or location..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all
              ${showFilters ? 'border-primary-500 bg-primary-50 text-primary-600' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
        {showFilters && (
          <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Type</label>
              <select className="input text-sm py-2" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                <option value="all">All Types</option>
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Category</label>
              <select className="input text-sm py-2" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="all">All Categories</option>
                {allCategories.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Max Price ($)</label>
              <input type="number" className="input text-sm py-2" placeholder="No limit"
                value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
            </div>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-500 font-medium">{filtered.length} properties found</p>

      {/* Property Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map(house => (
          <PropertyCard key={house.id} house={house} onClick={() => openModal(house)} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No properties match your search</p>
          </div>
        )}
      </div>

      {/* ── Property Detail Modal ── */}
      {selectedHouse && !lightboxOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>

            {ordered ? (
              <div className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-black text-gray-900 mb-2">Order Placed!</h2>
                <p className="text-gray-500 mb-6">Your request has been sent to the seller. They will contact you soon.</p>
                <button onClick={closeModal} className="btn-primary px-8">Done</button>
              </div>
            ) : (
              <>
                {/* ── Photo Gallery ── */}
                <div className="relative bg-black rounded-t-2xl overflow-hidden">
                  {/* Main photo */}
                  <div className="relative h-72 sm:h-80 cursor-zoom-in" onClick={() => openLightbox(activePhotoIdx)}>
                    <img
                      src={photos[activePhotoIdx]}
                      alt={`Photo ${activePhotoIdx + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {/* Expand icon */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/50 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                      <Expand className="w-3.5 h-3.5" /> Click to expand
                    </div>

                    {/* Photo counter */}
                    <div className="absolute top-3 right-12 bg-black/60 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                      <Images className="w-3.5 h-3.5" /> {activePhotoIdx + 1} / {photos.length}
                    </div>

                    {/* Close button */}
                    <button onClick={(e) => { e.stopPropagation(); closeModal(); }}
                      className="absolute top-3 right-3 w-9 h-9 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white transition-colors">
                      <X className="w-5 h-5" />
                    </button>

                    {/* Prev / Next on main photo */}
                    {photos.length > 1 && (
                      <>
                        <button onClick={e => { e.stopPropagation(); setActivePhotoIdx(i => (i - 1 + photos.length) % photos.length); }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center text-white transition-all hover:scale-110">
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={e => { e.stopPropagation(); setActivePhotoIdx(i => (i + 1) % photos.length); }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center text-white transition-all hover:scale-110">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {/* Badges */}
                    <div className="absolute bottom-3 left-3 flex gap-2">
                      <span className={`badge ${selectedHouse.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                        {selectedHouse.type === 'rent' ? 'For Rent' : 'For Sale'}
                      </span>
                      <span className="badge bg-white text-gray-700">{selectedHouse.category}</span>
                    </div>
                  </div>

                  {/* Thumbnail strip */}
                  {photos.length > 1 && (
                    <div className="flex gap-2 px-3 py-2.5 bg-black/80 overflow-x-auto">
                      {photos.map((src, i) => (
                        <button key={i} onClick={() => setActivePhotoIdx(i)}
                          className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all hover:scale-105
                            ${i === activePhotoIdx ? 'border-primary-400 ring-2 ring-primary-400/50' : 'border-white/20 hover:border-white/60'}`}>
                          <img src={src} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── Property Details ── */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3 gap-4">
                    <h2 className="font-black text-gray-900 text-xl leading-tight">{selectedHouse.title}</h2>
                    <span className="text-2xl font-black text-primary-600 flex-shrink-0">
                      ${selectedHouse.price.toLocaleString()}{selectedHouse.type === 'rent' ? '/mo' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-gray-500 text-sm mb-4">
                    <MapPin className="w-4 h-4" />{selectedHouse.location}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {[
                      ['Bedrooms',  selectedHouse.rooms],
                      ['Bathrooms', selectedHouse.bathrooms],
                      ['Area',      `${selectedHouse.area} sqft`],
                    ].map(([k, v]) => (
                      <div key={k} className="bg-gray-50 rounded-xl p-3 text-center">
                        <p className="font-bold text-gray-900">{v}</p>
                        <p className="text-xs text-gray-500">{k}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">{selectedHouse.description}</p>

                  {/* Amenities */}
                  {selectedHouse.amenities?.length > 0 && (
                    <div className="mb-5">
                      <p className="font-semibold text-gray-700 text-sm mb-2">Amenities</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedHouse.amenities.map(a => (
                          <span key={a} className="badge bg-primary-50 text-primary-700 text-xs">{a}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Seller info */}
                  {seller && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-5">
                      {seller.avatarImg
                        ? <img src={seller.avatarImg} alt={seller.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                        : <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                            style={{ backgroundColor: seller.avatarColor || '#3b82f6' }}>
                            {seller.avatar}
                          </div>
                      }
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{seller.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1"><User className="w-3 h-3" /> Verified Seller</p>
                      </div>
                    </div>
                  )}

                  {/* Order form */}
                  <div className="border-t border-gray-100 pt-4">
                    <p className="font-semibold text-gray-700 text-sm mb-2">Send a message to the seller</p>
                    <textarea className="input resize-none mb-3" rows={3}
                      placeholder="Hi, I'm interested in this property. Can we schedule a viewing?"
                      value={orderMsg} onChange={e => setOrderMsg(e.target.value)} />
                    <button onClick={handleOrder}
                      className="btn-primary w-full flex items-center justify-center gap-2">
                      <Send className="w-4 h-4" /> Place Order & Contact Seller
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
