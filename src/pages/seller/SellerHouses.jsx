import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, MapPin, Bed, X, Save, Building2, ImagePlus, Upload, Star, GripVertical, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../data/mockData';

const MAX_PHOTOS  = 10;
const MAX_SIZE_MB = 5;

function PhotoUploader({ photos, onChange }) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver]   = useState(false);
  const [imgError, setImgError]   = useState('');
  const [dragIdx, setDragIdx]     = useState(null);

  const processFiles = useCallback((files) => {
    setImgError('');
    const arr = Array.from(files);
    if (photos.length + arr.length > MAX_PHOTOS) {
      setImgError(`Max ${MAX_PHOTOS} photos allowed. You have ${photos.length}.`); return;
    }
    const bad = arr.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (bad.length) { setImgError(`${bad.map(f => f.name).join(', ')} exceed ${MAX_SIZE_MB} MB.`); return; }
    const nonImg = arr.filter(f => !f.type.startsWith('image/'));
    if (nonImg.length) { setImgError('Only image files allowed.'); return; }

    arr.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        onChange(prev => {
          if (prev.length >= MAX_PHOTOS) return prev;
          return [...prev, e.target.result];
        });
      };
      reader.readAsDataURL(file);
    });
  }, [photos.length, onChange]);

  const handleDrop = (e) => { e.preventDefault(); setDragOver(false); processFiles(e.dataTransfer.files); };
  const handleFileChange = (e) => { processFiles(e.target.files); e.target.value = ''; };

  const removePhoto = (idx) => onChange(prev => prev.filter((_, i) => i !== idx));
  const setMain    = (idx) => onChange(prev => { const a = [...prev]; const [p] = a.splice(idx, 1); return [p, ...a]; });

  const onDragStart = (idx) => setDragIdx(idx);
  const onDragOverThumb = (e, idx) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    onChange(prev => {
      const a = [...prev]; const [m] = a.splice(dragIdx, 1); a.splice(idx, 0, m);
      setDragIdx(idx); return a;
    });
  };

  return (
    <div>
      {imgError && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl mb-3 text-xs">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />{imgError}
        </div>
      )}

      {photos.length < MAX_PHOTOS && (
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all mb-4
            ${dragOver ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}>
          <Upload className={`w-6 h-6 mx-auto mb-2 ${dragOver ? 'text-primary-500' : 'text-gray-400'}`} />
          <p className="text-sm font-semibold text-gray-600">
            {dragOver ? 'Drop photos here' : 'Click or drag & drop photos'}
          </p>
          <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP · Max {MAX_SIZE_MB} MB · Up to {MAX_PHOTOS}</p>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />

      {photos.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
            <GripVertical className="w-3 h-3" /> Drag to reorder · First = cover
          </p>
          <div className="grid grid-cols-4 gap-2">
            {photos.map((src, idx) => (
              <div key={idx} draggable
                onDragStart={() => onDragStart(idx)}
                onDragOver={e => onDragOverThumb(e, idx)}
                onDragEnd={() => setDragIdx(null)}
                className={`relative group rounded-xl overflow-hidden aspect-square border-2 cursor-grab
                  ${idx === 0 ? 'border-primary-500' : 'border-gray-200 hover:border-primary-300'}
                  ${dragIdx === idx ? 'opacity-50 scale-95' : ''}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute top-1 left-1 bg-primary-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5" /> Cover
                  </span>
                )}
                <span className="absolute bottom-1 left-1 bg-black/50 text-white text-xs font-bold px-1.5 py-0.5 rounded">{idx + 1}</span>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                  {idx !== 0 && (
                    <button type="button" onClick={() => setMain(idx)}
                      className="bg-primary-600 text-white text-xs px-2 py-1 rounded-lg font-semibold">
                      Cover
                    </button>
                  )}
                  <button type="button" onClick={() => removePhoto(idx)}
                    className="bg-red-600 text-white text-xs px-2 py-1 rounded-lg font-semibold">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-400 hover:bg-primary-50 flex flex-col items-center justify-center gap-1 transition-all">
                <Plus className="w-5 h-5 text-gray-400" />
                <span className="text-xs text-gray-400">Add</span>
              </button>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-2">{MAX_PHOTOS - photos.length} more can be added</p>
        </div>
      )}
    </div>
  );
}

export default function SellerHouses() {
  const { currentUser, houses, deleteHouse, updateHouse } = useApp();
  const [editHouse, setEditHouse] = useState(null);
  const [editForm, setEditForm]   = useState({});

  const myHouses = houses.filter(h => h.sellerId === currentUser.id);

  const openEdit = (h) => { setEditHouse(h); setEditForm({ ...h, photos: [...(h.photos || [])] }); };
  const saveEdit = () => { updateHouse(editHouse.id, editForm); setEditHouse(null); };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{myHouses.length} propert{myHouses.length === 1 ? 'y' : 'ies'} listed</p>
        <Link to="/seller/add" className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4">
          <Plus className="w-4 h-4" /> Add Property
        </Link>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {myHouses.map(house => (
          <div key={house.id} className="card overflow-hidden">
            <div className="relative h-44">
              <img src={house.photos?.[0]} alt={house.title} className="w-full h-full object-cover" />
              {/* Photo count badge */}
              {house.photos?.length > 1 && (
                <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ImagePlus className="w-3 h-3" /> {house.photos.length}
                </span>
              )}
              <div className="absolute top-2 left-2 flex gap-1">
                <span className={`badge text-xs ${house.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                  {house.type === 'rent' ? 'Rent' : 'Sale'}
                </span>
                <span className="badge bg-white text-gray-700 text-xs">{house.category}</span>
              </div>
              <div className="absolute top-2 right-2">
                <span className={`badge text-xs ${house.status === 'available' ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'}`}>
                  {house.status}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-gray-900 truncate mb-1">{house.title}</h3>
              <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
                <MapPin className="w-3 h-3" />{house.location}
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                <span className="flex items-center gap-1"><Bed className="w-3 h-3" />{house.rooms} beds</span>
                <span className="font-bold text-primary-600 text-sm">
                  ${house.price.toLocaleString()}{house.type === 'rent' ? '/mo' : ''}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(house)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-blue-50 text-blue-600 text-sm font-semibold hover:bg-blue-100 transition-colors">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => updateHouse(house.id, { status: house.status === 'available' ? 'sold' : 'available' })}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-gray-50 text-gray-600 text-sm font-semibold hover:bg-gray-100 transition-colors">
                  {house.status === 'available' ? 'Mark Sold' : 'Mark Available'}
                </button>
                <button onClick={() => deleteHouse(house.id)}
                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {myHouses.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="mb-4">No properties yet</p>
            <Link to="/seller/add" className="btn-primary text-sm py-2 px-4">Add Your First Property</Link>
          </div>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {editHouse && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-black text-gray-900 text-lg">Edit Property</h2>
              <button onClick={() => setEditHouse(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Basic fields */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                  <input className="input" value={editForm.title || ''}
                    onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Price</label>
                  <input type="number" className="input" value={editForm.price || ''}
                    onChange={e => setEditForm(p => ({ ...p, price: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                  <input className="input" value={editForm.location || ''}
                    onChange={e => setEditForm(p => ({ ...p, location: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                  <select className="input" value={editForm.type || 'rent'}
                    onChange={e => setEditForm(p => ({ ...p, type: e.target.value }))}>
                    <option value="rent">For Rent</option>
                    <option value="sale">For Sale</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                  <select className="input" value={editForm.category || ''}
                    onChange={e => setEditForm(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES[editForm.type || 'rent'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Rooms</label>
                  <input type="number" className="input" value={editForm.rooms || ''}
                    onChange={e => setEditForm(p => ({ ...p, rooms: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Bathrooms</label>
                  <input type="number" className="input" value={editForm.bathrooms || ''}
                    onChange={e => setEditForm(p => ({ ...p, bathrooms: Number(e.target.value) }))} />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea className="input resize-none" rows={3} value={editForm.description || ''}
                    onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} />
                </div>
              </div>

              {/* Photo uploader */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <ImagePlus className="w-4 h-4 text-primary-600" />
                  Photos ({editForm.photos?.length || 0}/{MAX_PHOTOS})
                </label>
                <PhotoUploader
                  photos={editForm.photos || []}
                  onChange={updater => setEditForm(p => ({
                    ...p,
                    photos: typeof updater === 'function' ? updater(p.photos || []) : updater,
                  }))}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditHouse(null)} className="btn-secondary flex-1">Cancel</button>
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
