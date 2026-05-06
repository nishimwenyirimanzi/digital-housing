import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, CheckCircle, Home, ImagePlus, Upload, Star, GripVertical, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';

const AMENITIES_LIST = [
  'WiFi', 'Parking', 'Gym', 'Pool', 'Garden', 'Security',
  'Garage', 'Balcony', 'Elevator', 'Concierge', 'Laundry', 'Pet Friendly',
];

const MAX_PHOTOS  = 10;
const MAX_SIZE_MB = 5;

export default function SellerAddHouse() {
  const { addHouse } = useApp();
  const navigate     = useNavigate();
  const fileInputRef = useRef(null);

  const [success, setSuccess]   = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [imgError, setImgError] = useState('');
  const [dragIdx, setDragIdx]   = useState(null); // index being dragged for reorder

  const [form, setForm] = useState({
    title: '', type: 'rent', category: 'Apartment', price: '',
    location: '', rooms: '', bathrooms: '', area: '',
    description: '', amenities: [], photos: [], featured: false, status: 'available',
  });

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));
  const toggleAmenity = (a) => set('amenities',
    form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities, a]
  );

  // ── Image processing ──────────────────────────────────────────────────────
  const processFiles = useCallback((files) => {
    setImgError('');
    const fileArr = Array.from(files);

    if (form.photos.length + fileArr.length > MAX_PHOTOS) {
      setImgError(`You can upload a maximum of ${MAX_PHOTOS} photos. Currently have ${form.photos.length}.`);
      return;
    }

    const oversized = fileArr.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (oversized.length > 0) {
      setImgError(`${oversized.map(f => f.name).join(', ')} exceed${oversized.length === 1 ? 's' : ''} the ${MAX_SIZE_MB} MB limit.`);
      return;
    }

    const nonImages = fileArr.filter(f => !f.type.startsWith('image/'));
    if (nonImages.length > 0) {
      setImgError('Only image files are allowed (JPG, PNG, GIF, WebP).');
      return;
    }

    fileArr.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setForm(prev => {
          if (prev.photos.length >= MAX_PHOTOS) return prev;
          return { ...prev, photos: [...prev.photos, e.target.result] };
        });
      };
      reader.readAsDataURL(file);
    });
  }, [form.photos.length]);

  const handleFileChange = (e) => {
    processFiles(e.target.files);
    e.target.value = ''; // reset so same files can be re-selected
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  const removePhoto = (idx) => {
    setForm(p => ({ ...p, photos: p.photos.filter((_, i) => i !== idx) }));
  };

  const setMainPhoto = (idx) => {
    // Move selected photo to index 0 (main/cover photo)
    setForm(p => {
      const photos = [...p.photos];
      const [picked] = photos.splice(idx, 1);
      return { ...p, photos: [picked, ...photos] };
    });
  };

  // Drag-to-reorder handlers
  const onDragStart = (idx) => setDragIdx(idx);
  const onDragOverThumb = (e, idx) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    setForm(p => {
      const photos = [...p.photos];
      const [moved] = photos.splice(dragIdx, 1);
      photos.splice(idx, 0, moved);
      setDragIdx(idx);
      return { ...p, photos };
    });
  };
  const onDragEnd = () => setDragIdx(null);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.photos.length === 0) {
      setImgError('Please upload at least one photo.');
      document.getElementById('photos-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    addHouse({
      ...form,
      price:     Number(form.price),
      rooms:     Number(form.rooms),
      bathrooms: Number(form.bathrooms),
      area:      Number(form.area),
    });
    setSuccess(true);
    setTimeout(() => navigate('/seller/houses'), 2000);
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (success) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-black text-gray-900 mb-2">Property Added!</h2>
        <p className="text-gray-500">Redirecting to your properties...</p>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">

      {/* ── Basic Info ── */}
      <div className="card p-6">
        <h2 className="font-black text-gray-900 text-lg mb-5 flex items-center gap-2">
          <Home className="w-5 h-5 text-primary-600" /> Basic Information
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Property Title *</label>
            <input className="input" placeholder="e.g. Modern Downtown Apartment"
              value={form.title} onChange={e => set('title', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Listing Type *</label>
            <select className="input" value={form.type}
              onChange={e => { set('type', e.target.value); set('category', CATEGORIES[e.target.value][0]); }}>
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
            <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES[form.type].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Price {form.type === 'rent' ? '($/month)' : '($)'} *
            </label>
            <input type="number" className="input" placeholder="0"
              value={form.price} onChange={e => set('price', e.target.value)} required min="1" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Location *</label>
            <input className="input" placeholder="City, State"
              value={form.location} onChange={e => set('location', e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Bedrooms *</label>
            <input type="number" className="input" placeholder="0"
              value={form.rooms} onChange={e => set('rooms', e.target.value)} required min="0" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Bathrooms *</label>
            <input type="number" className="input" placeholder="0"
              value={form.bathrooms} onChange={e => set('bathrooms', e.target.value)} required min="0" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Area (sqft) *</label>
            <input type="number" className="input" placeholder="0"
              value={form.area} onChange={e => set('area', e.target.value)} required min="1" />
          </div>
          <div className="flex items-center gap-3 pt-6">
            <input type="checkbox" id="featured" checked={form.featured}
              onChange={e => set('featured', e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded" />
            <label htmlFor="featured" className="text-sm font-semibold text-gray-700">Mark as Featured</label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
            <textarea className="input resize-none" rows={4}
              placeholder="Describe your property in detail..."
              value={form.description} onChange={e => set('description', e.target.value)} required />
          </div>
        </div>
      </div>

      {/* ── Amenities ── */}
      <div className="card p-6">
        <h2 className="font-black text-gray-900 text-lg mb-5">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {AMENITIES_LIST.map(a => (
            <button key={a} type="button" onClick={() => toggleAmenity(a)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all
                ${form.amenities.includes(a)
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* ── Photos ── */}
      <div className="card p-6" id="photos-section">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-black text-gray-900 text-lg flex items-center gap-2">
            <ImagePlus className="w-5 h-5 text-primary-600" /> Property Photos
          </h2>
          <span className="text-xs text-gray-400 font-medium">
            {form.photos.length} / {MAX_PHOTOS} photos
          </span>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Upload up to {MAX_PHOTOS} photos from your computer. The first photo will be the cover image.
          Drag thumbnails to reorder.
        </p>

        {imgError && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{imgError}</span>
          </div>
        )}

        {/* Drop zone */}
        {form.photos.length < MAX_PHOTOS && (
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-5
              ${dragOver
                ? 'border-primary-500 bg-primary-50 scale-[1.01]'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}>
            <div className="flex flex-col items-center gap-3">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors
                ${dragOver ? 'bg-primary-100' : 'bg-gray-100'}`}>
                <Upload className={`w-7 h-7 ${dragOver ? 'text-primary-600' : 'text-gray-400'}`} />
              </div>
              <div>
                <p className="font-bold text-gray-700">
                  {dragOver ? 'Drop your photos here' : 'Click to upload or drag & drop'}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  JPG, PNG, GIF, WebP · Max {MAX_SIZE_MB} MB per file · Up to {MAX_PHOTOS} photos
                </p>
              </div>
              <button type="button"
                className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors">
                <ImagePlus className="w-4 h-4" /> Choose Photos
              </button>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Photo grid preview */}
        {form.photos.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-3 flex items-center gap-1">
              <GripVertical className="w-3.5 h-3.5" /> Drag to reorder · First photo is the cover
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {form.photos.map((src, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={() => onDragStart(idx)}
                  onDragOver={e => onDragOverThumb(e, idx)}
                  onDragEnd={onDragEnd}
                  className={`relative group rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-grab active:cursor-grabbing
                    ${idx === 0 ? 'border-primary-500 ring-2 ring-primary-300' : 'border-gray-200 hover:border-primary-300'}
                    ${dragIdx === idx ? 'opacity-50 scale-95' : ''}`}>

                  <img src={src} alt={`Photo ${idx + 1}`}
                    className="w-full h-full object-cover" />

                  {/* Cover badge */}
                  {idx === 0 && (
                    <div className="absolute top-1.5 left-1.5">
                      <span className="flex items-center gap-1 bg-primary-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        <Star className="w-2.5 h-2.5" /> Cover
                      </span>
                    </div>
                  )}

                  {/* Photo number */}
                  <div className="absolute bottom-1.5 left-1.5">
                    <span className="bg-black/50 text-white text-xs font-bold px-1.5 py-0.5 rounded-md">
                      {idx + 1}
                    </span>
                  </div>

                  {/* Hover overlay with actions */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    {idx !== 0 && (
                      <button type="button" onClick={() => setMainPhoto(idx)}
                        title="Set as cover"
                        className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors">
                        <Star className="w-3 h-3" /> Cover
                      </button>
                    )}
                    <button type="button" onClick={() => removePhoto(idx)}
                      title="Remove photo"
                      className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors">
                      <X className="w-3 h-3" /> Remove
                    </button>
                  </div>

                  {/* Drag handle indicator */}
                  <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-black/50 rounded-md p-0.5">
                      <GripVertical className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                </div>
              ))}

              {/* Add more button (if under limit) */}
              {form.photos.length < MAX_PHOTOS && (
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-400 hover:bg-primary-50 flex flex-col items-center justify-center gap-2 transition-all group">
                  <Plus className="w-6 h-6 text-gray-400 group-hover:text-primary-500" />
                  <span className="text-xs text-gray-400 group-hover:text-primary-500 font-medium">Add more</span>
                </button>
              )}
            </div>

            <p className="text-xs text-gray-400 mt-3">
              {MAX_PHOTOS - form.photos.length} more photo{MAX_PHOTOS - form.photos.length !== 1 ? 's' : ''} can be added
            </p>
          </div>
        )}
      </div>

      {/* ── Actions ── */}
      <div className="flex gap-4">
        <button type="button" onClick={() => navigate('/seller/houses')} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" /> Add Property
        </button>
      </div>
    </form>
  );
}
