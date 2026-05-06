import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Maximize, Heart, Star } from 'lucide-react';

export default function HouseCard({ house, actions }) {
  const formatPrice = (price, type) =>
    type === 'rent' ? `$${price.toLocaleString()}/mo` : `$${price.toLocaleString()}`;

  return (
    <div className="card overflow-hidden group">
      <div className="relative overflow-hidden h-52">
        <img src={house.photos?.[0] || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'}
          alt={house.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`badge ${house.type === 'rent' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
            For {house.type === 'rent' ? 'Rent' : 'Sale'}
          </span>
          <span className="badge bg-white text-gray-700 shadow-sm">{house.category}</span>
        </div>
        {house.featured && (
          <div className="absolute top-3 right-3">
            <span className="badge bg-gold-500 text-white"><Star className="w-3 h-3 mr-1" />Featured</span>
          </div>
        )}
        <div className="absolute bottom-3 right-3">
          <span className={`badge ${house.status === 'available' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            {house.status}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-bold text-gray-900 text-lg mb-1 truncate">{house.title}</h3>
        <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
          <MapPin className="w-4 h-4 text-primary-500" />
          <span>{house.location}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
          <span className="flex items-center gap-1"><Bed className="w-4 h-4" />{house.rooms} Beds</span>
          <span className="flex items-center gap-1"><Bath className="w-4 h-4" />{house.bathrooms} Baths</span>
          <span className="flex items-center gap-1"><Maximize className="w-4 h-4" />{house.area} sqft</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary-600">{formatPrice(house.price, house.type)}</span>
          <div className="flex gap-2">
            {actions ? actions(house) : (
              <Link to={`/houses/${house.id}`} className="btn-primary text-sm py-2 px-4">View Details</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
