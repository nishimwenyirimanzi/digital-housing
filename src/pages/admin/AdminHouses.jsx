import { useState, useEffect, useCallback } from 'react';
import {
  Search, Trash2, Eye, MapPin, Bed, Bath, Maximize,
  Building2, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut,
  Images, Expand, Star, User, CheckCircle, Filter
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import UserAvatar from '../../components/UserAvatar';

// ── Lightbox ──────────────────────────────────────────────────────────────────
function Lightbox({ photos, startIndex, onClose }) {
  const [idx, setIdx]   = useState(startIndex);
  const [zoom, setZoom] = useState(1);

  const prev = useCallback(() => { setIdx(i => (i - 1 + photos.length) % photos.length); setZoom(1); }, [photos.length]);
  const next = useCallback(() => { setIdx(i => (i + 1) % photos.length); setZoom(1); }, [photos.length]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === 'ArrowLeft')  prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape')     onClose();
      if (e.key === '+')          setZoom(z => Math.min(z + 0.5, 4));
      if (e.key === '-')          setZoom(z => Math.max(z - 0.5, 1));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [prev, next, onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col" onClick={onClose}>
      <div className="flex items-center justify-between px-5 py-3 bg-black/80 flex-shrink-0" onClick={e => e.stopPropagation()}>
        <span className="text-white font-semibold text-sm">{idx + 1} / {photos.length}</span>
        <div className="flex items-center gap-2">
          <button onClick={() => setZoom(z => Math.max(z - 0.5, 1))} disabled={zoom <= 1}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-colors">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-white text-xs font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(z + 0.5, 4))} disabled={zoom >= 4}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-colors">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-red-500/80 text-white transition-colors ml-2">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden flex items-center justify-center" onClick={e => e.stopPropagation()}>
        <img src={photos[idx]} alt={`Photo ${idx + 1}`} draggable={false}
          style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease', maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        {photos.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-all hover:scale-110">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-all hover:scale-110">
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex-shrink-0 bg-black/80 px-4 py-3" onClick={e => e.stopPropagation()}>
          <div className="flex gap-2 overflow-x-auto pb-1 justify-center">
            {photos.map((src, i) => (
              <button key={i} onClick={() => { setIdx(i); setZoom(1); }}
                className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all hover:scale-105
                  ${i === idx ? 'border-primary-400 ring-2 ring-primary-400/50' : 'border-white/20 hover:border-white/50'}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 mt-1">← → keys to navigate · +/- to zoom · Esc to close</p>
        </div>
      )}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminHouses() {
  const { houses, users, orders, deleteHouse } = useApp();
  const [search, setSearch]         = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sellerFilter, setSellerFilter] = useState('all');
  const [preview, setPreview]       = useState(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen]     = useState(false);
  const [lightboxStart, setLightboxStart]   = useState(0);

  const sellers = users.filter(u => u.role === 'seller');

  const filtered = houses.filter(h => {
    const matchSearch = h.title.toLowerCase().includes(search.toLowerCase()) ||
                        h.location.toLowerCase().includes(search.toLowerCase()) ||
                        h.sellerName?.toLowerCase().includes(search.toLowerCase());
    const matchType   = typeFilter === 'all' || h.type === typeFilter;
    const matchSeller = sellerFilter === 'all' || String(h.sellerId) === sellerFilter;
    return matchSearch && matchType && matchSeller;
  });

  const openPreview = (house) => {
    setPreview(house);
    setActivePhotoIdx(0);
  };

  const photos = preview?.photos || [];
  const previewSeller = preview ? users.find(u => u.id === preview.sellerId) : null;
  const previewOrders = preview ? orders.filter(o => o.houseId === preview.id) : [];

  return (
    <div className="space-y-5">
      {lightboxOpen && preview && (
        <Lightbox photos={photos} startIndex={lightboxStart} onClose={() => setLightboxOpen(false)} />
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-10" placeholder="Search by title, location, or seller..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'rent', 'sale'].map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all
                ${typeFilter === t ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {t === 'all' ? 'All Types' : `For ${t}`}
            </button>
          ))}
          <select className="input text-sm py-2 px-3 w-auto"
            value={sellerFilter} onChange={e => setSellerFilter(e.target.value)}>
            <option value="all">All Sellers</option>
            {sellers.map(s => <option key={s.id} value={String(s.id)}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-3 text-sm text-gray-500">
        <span className="font-semibold text-gray-700">{filtered.length}</span> properties found
        {sellerFilter !== 'all' && (
          <span className="badge bg-blue-100 text-blue-700">
            Seller: {sellers.find(s => String(s.id) === sellerFilter)?.name}
          </span>
        )}
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map(house => {
          const housePhotos = house.photos || [];
          const houseOrders = orders.filter(o => o.houseId === house.id);
          return (
            <div key={house.id} className="card overflow-hidden group">
              {/* Photo */}
              <div className="relative h-48 overflow-hidden cursor-pointer" onClick={() => openPreview(house)}>
                <img src={housePhotos[0]} alt={house.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />

                {/* Photo count */}
                {housePhotos.length > 1 && (
                  <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
                    <Images className="w-3 h-3" /> {housePhotos.length}
                  </div>
                )}

                {/* Mini thumbnails */}
                {housePhotos.length > 1 && (
                  <div className="absolute bottom-2 left-2 flex gap-1" onClick={e => e.stopPropagation()}>
                    {housePhotos.slice(0, 4).map((src, i) => (
                      <div key={i} className="w-7 h-7 rounded-md overflow-hidden border border-white/60">
                        <img src={src} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {housePhotos.length > 4 && (
                      <div className="w-7 h-7 rounded-md bg-black/60 flex items-center justify-center text-white text-xs font-bold border border-white/40">
                        +{housePhotos.length - 4}
                      </div>
                    )}
                  </div>
                )}

                <div className="absolute top-2 left-2 flex gap-1">
                  <span className={`badge text-xs ${house.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                    {house.type === 'rent' ? 'Rent' : 'Sale'}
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
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1"><Bed className="w-3 h-3" />{house.rooms} beds</span>
                  <span className="flex items-center gap-1"><Bath className="w-3 h-3" />{house.bathrooms} baths</span>
                  <span className="font-bold text-primary-600">${house.price.toLocaleString()}{house.type === 'rent' ? '/mo' : ''}</span>
                </div>

                {/* Seller + orders row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <UserAvatar user={previewSeller || users.find(u => u.id === house.sellerId)} size="w-5 h-5" textSize="text-xs" rounded="rounded-full" />
                    <span>{house.sellerName}</span>
                  </div>
                  {houseOrders.length > 0 && (
                    <span className="badge bg-orange-100 text-orange-700 text-xs">
                      {houseOrders.length} order{houseOrders.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <button onClick={() => openPreview(house)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-blue-50 text-blue-600 text-sm font-semibold hover:bg-blue-100 transition-colors">
                    <Eye className="w-4 h-4" /> View All Photos
                  </button>
                  <button onClick={() => deleteHouse(house.id)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition-colors">
                    <Trash2 className="w-4 h-4" /> Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No properties found</p>
          </div>
        )}
      </div>

      {/* ── Full Preview Modal ── */}
      {preview && !lightboxOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>

            {/* Photo gallery */}
            <div className="relative bg-black rounded-t-2xl overflow-hidden">
              {/* Main photo */}
              <div className="relative h-72 sm:h-80 cursor-zoom-in" onClick={() => { setLightboxStart(activePhotoIdx); setLightboxOpen(true); }}>
                <img src={photos[activePhotoIdx]} alt={`Photo ${activePhotoIdx + 1}`}
                  className="w-full h-full object-cover" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/50 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                  <Expand className="w-3.5 h-3.5" /> Click to expand
                </div>
                <div className="absolute top-3 right-12 bg-black/60 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                  <Images className="w-3.5 h-3.5" /> {activePhotoIdx + 1} / {photos.length}
                </div>
                <button onClick={e => { e.stopPropagation(); setPreview(null); }}
                  className="absolute top-3 right-3 w-9 h-9 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>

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

                <div className="absolute bottom-3 left-3 flex gap-2">
                  <span className={`badge ${preview.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                    {preview.type === 'rent' ? 'For Rent' : 'For Sale'}
                  </span>
                  <span className="badge bg-white text-gray-700">{preview.category}</span>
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

            {/* Details */}
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-black text-gray-900 text-xl">{preview.title}</h2>
                <span className="text-2xl font-black text-primary-600 flex-shrink-0">
                  ${preview.price.toLocaleString()}{preview.type === 'rent' ? '/mo' : ''}
                </span>
              </div>

              <div className="flex items-center gap-1 text-gray-500 text-sm">
                <MapPin className="w-4 h-4" />{preview.location}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[['Bedrooms', preview.rooms], ['Bathrooms', preview.bathrooms], ['Area', `${preview.area} sqft`]].map(([k, v]) => (
                  <div key={k} className="bg-gray-50 rounded-xl p-3 text-center">
                    <p className="font-bold text-gray-900">{v}</p>
                    <p className="text-xs text-gray-500">{k}</p>
                  </div>
                ))}
              </div>

              <p className="text-gray-600 text-sm leading-relaxed">{preview.description}</p>

              {preview.amenities?.length > 0 && (
                <div>
                  <p className="font-semibold text-gray-700 text-sm mb-2">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {preview.amenities.map(a => (
                      <span key={a} className="badge bg-primary-50 text-primary-700 text-xs">{a}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Seller info */}
              {previewSeller && (
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <UserAvatar user={previewSeller} size="w-11 h-11" rounded="rounded-full" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900">{previewSeller.name}</p>
                    <p className="text-xs text-gray-500">{previewSeller.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge bg-blue-100 text-blue-700 text-xs">Seller</span>
                      {previewSeller.plan && (
                        <span className="badge bg-green-100 text-green-700 text-xs capitalize">{previewSeller.plan} plan</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    <p>Listed: {preview.createdAt}</p>
                    <p className="mt-0.5">{photos.length} photo{photos.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
              )}

              {/* Orders for this property */}
              {previewOrders.length > 0 && (
                <div>
                  <p className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    Orders for this property
                    <span className="badge bg-orange-100 text-orange-700">{previewOrders.length}</span>
                  </p>
                  <div className="space-y-2">
                    {previewOrders.map(o => (
                      <div key={o.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-orange-600 font-bold text-xs">{o.customerName?.slice(0,2).toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-sm">{o.customerName}</p>
                          {o.message && <p className="text-xs text-gray-500 truncate italic">"{o.message}"</p>}
                          <p className="text-xs text-gray-400">{o.createdAt}</p>
                        </div>
                        <span className={`badge text-xs flex-shrink-0 ${
                          o.status === 'approved' ? 'bg-green-100 text-green-700' :
                          o.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'}`}>
                          {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button onClick={() => setPreview(null)} className="btn-secondary flex-1">Close</button>
                <button onClick={() => { deleteHouse(preview.id); setPreview(null); }}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition-all">
                  <Trash2 className="w-4 h-4" /> Remove Property
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
