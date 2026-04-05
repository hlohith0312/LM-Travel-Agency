import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  FaStar, FaMapMarkerAlt, FaWifi, FaCoffee, FaSwimmingPool, 
  FaParking, FaSnowflake, FaTv, FaDumbbell, FaSpa, FaCheck,
  FaSearch, FaFilter, FaSortAmountDown, FaRupeeSign
} from 'react-icons/fa';
import { MdOutlineFreeBreakfast, MdFamilyRestroom, MdOutlinePets } from 'react-icons/md';
import api from '../utils/api';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AMENITY_ICONS = {
  "Free WiFi": <FaWifi />, "Restaurant": <FaCoffee />, "Pool": <FaSwimmingPool />,
  "Parking": <FaParking />, "AC": <FaSnowflake />, "TV": <FaTv />,
  "Gym": <FaDumbbell />, "Spa": <FaSpa />, "Breakfast Included": <MdOutlineFreeBreakfast />,
  "Family Rooms": <MdFamilyRestroom />, "Pets Allowed": <MdOutlinePets />
};

export default function Hotels() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search Form State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('city') || '');
  
  // Filter & Sort State
  const [filters, setFilters] = useState({
    priceRange: [0, 1000000],
    starRating: [],
    hotelType: [],
    amenities: [],
    guestRating: 0
  });
  
  const [sortBy, setSortBy] = useState('popular');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    fetchHotels();
  }, [searchParams]);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const city = searchParams.get('city');
      const query = city ? `?city=${city}&limit=100` : `?limit=100`;
      const res = await api.get(`/hotels${query}`);
      setHotels(res.data.hotels || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch hotels');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ city: searchQuery.trim() });
    } else {
      setSearchParams({});
    }
  };

  // Filtering Logic
  const filteredHotels = useMemo(() => {
    return hotels.filter(hotel => {
      // Base Price Filter
      if (hotel.base_price < filters.priceRange[0] || hotel.base_price > filters.priceRange[1]) return false;
      
      // Star Rating Filter
      if (filters.starRating.length > 0 && !filters.starRating.includes(hotel.star_rating)) return false;
      
      // Hotel Type Filter
      if (filters.hotelType.length > 0 && !filters.hotelType.includes(hotel.hotel_type)) return false;
      
      // Amenities Filter
      if (filters.amenities.length > 0) {
        const hasAllAmenities = filters.amenities.every(am => hotel.amenities?.includes(am));
        if (!hasAllAmenities) return false;
      }

      // Guest Rating Filter
      if (filters.guestRating > 0 && (hotel.rating || 0) < filters.guestRating) return false;

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'price_low': return a.base_price - b.base_price;
        case 'price_high': return b.base_price - a.base_price;
        case 'rating': return (b.rating || 0) - (a.rating || 0);
        case 'popular': 
        default:
          return (b.review_count || 0) - (a.review_count || 0);
      }
    });
  }, [hotels, filters, sortBy]);

  const toggleFilter = (type, value) => {
    setFilters(prev => {
      const current = prev[type];
      const updated = current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value];
      return { ...prev, [type]: updated };
    });
  };

  const clearFilters = () => {
    setFilters({ priceRange: [0, 1000000], starRating: [], hotelType: [], amenities: [], guestRating: 0 });
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 pt-24 pb-12 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-6 text-center">
            Find Your Perfect Stay
          </h1>
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto bg-white p-3 rounded-xl shadow-2xl flex flex-col md:flex-row gap-3">
            <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white transition-all">
              <div className="pl-5 pr-3 text-blue-600">
                <FaMapMarkerAlt className="text-xl" />
              </div>
              <input
                type="text"
                placeholder="Where do you want to stay? (e.g. Goa, Dubai, Manali)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-4 pr-5 bg-transparent focus:outline-none text-gray-800 text-lg font-medium"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-colors flex items-center justify-center gap-2"
            >
              <FaSearch /> Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Mobile Filter Toggle */}
          <button 
            className="lg:hidden w-full bg-white p-4 rounded-xl shadow border border-gray-200 flex items-center justify-between font-semibold text-gray-700"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <span className="flex items-center gap-2"><FaFilter /> Filter & Sort</span>
            <span>{filteredHotels.length} Properties</span>
          </button>

          {/* Left Sidebar: Filters */}
          <div className={`${isFilterOpen ? 'block' : 'hidden'} lg:block w-full lg:w-1/4 space-y-6`}>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <h2 className="text-xl font-bold text-gray-800">Filters</h2>
                <button onClick={clearFilters} className="text-sm font-semibold text-blue-600 hover:text-blue-800">
                  Clear All
                </button>
              </div>

              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider">Price per night</h3>
                <div className="space-y-2.5">
                  {[[0, 5000, 'Up to ₹5,000'], [5000, 10000, '₹5,000 - ₹10,000'], [10000, 20000, '₹10,000 - ₹20,000'], [20000, 50000, '₹20,000 - ₹50,000'], [50000, 1000000, '₹50,000+']].map(([min, max, label], idx) => {
                    const isActive = filters.priceRange[0] === min && filters.priceRange[1] === max;
                    return (
                      <label key={idx} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${isActive ? 'bg-blue-600 border-blue-600' : 'border-gray-300 group-hover:border-blue-400'}`}>
                          {isActive && <FaCheck className="text-white text-[10px]" />}
                        </div>
                        <input 
                          type="radio" 
                          name="price"
                          className="hidden" 
                          onChange={() => setFilters(prev => ({ ...prev, priceRange: [min, max] }))} 
                        />
                        <span className="text-gray-600 font-medium text-sm group-hover:text-gray-900">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mb-6 border-t pt-5">
                <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider">Star Category</h3>
                <div className="space-y-2.5">
                  {[5, 4, 3].map(stars => (
                    <label key={stars} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${filters.starRating.includes(stars) ? 'bg-blue-600 border-blue-600' : 'border-gray-300 group-hover:border-blue-400'}`}>
                        {filters.starRating.includes(stars) && <FaCheck className="text-white text-[10px]" />}
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        onChange={() => toggleFilter('starRating', stars)} 
                      />
                      <span className="flex items-center text-yellow-500 text-xs gap-0.5">
                        {[...Array(stars)].map((_, i) => <FaStar key={i} />)}
                      </span>
                      <span className="text-gray-500 text-sm ml-1">Star</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6 border-t pt-5">
                <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider">Property Type</h3>
                <div className="space-y-2.5">
                  {['hotel', 'resort', 'heritage', 'villa', 'hostel'].map(type => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group capitalize">
                      <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${filters.hotelType.includes(type) ? 'bg-blue-600 border-blue-600' : 'border-gray-300 group-hover:border-blue-400'}`}>
                        {filters.hotelType.includes(type) && <FaCheck className="text-white text-[10px]" />}
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        onChange={() => toggleFilter('hotelType', type)} 
                      />
                      <span className="text-gray-600 font-medium text-sm group-hover:text-gray-900">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t pt-5">
                <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider">Facilities</h3>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {["Free WiFi", "Pool", "Spa", "Gym", "Restaurant", "Bar"].map(am => (
                    <label key={am} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${filters.amenities.includes(am) ? 'bg-blue-600 border-blue-600' : 'border-gray-300 group-hover:border-blue-400'}`}>
                        {filters.amenities.includes(am) && <FaCheck className="text-white text-[10px]" />}
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        onChange={() => toggleFilter('amenities', am)} 
                      />
                      <span className="text-gray-600 font-medium text-sm group-hover:text-gray-900">{am}</span>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Right Content: Hotel List */}
          <div className="w-full lg:w-3/4">
            
            {/* Results Header & Sorting */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-800">
                {searchParams.get('city') ? `Hotels in ${searchParams.get('city')}` : 'All Hotels'}
                <span className="text-gray-500 font-normal text-base ml-2">({filteredHotels.length} properties)</span>
              </h2>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-semibold text-gray-500 flex items-center gap-1"><FaSortAmountDown/> Sort By:</span>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 font-medium outline-none cursor-pointer"
                >
                  <option value="popular">Popularity</option>
                  <option value="price_low">Price - Low to High</option>
                  <option value="price_high">Price - High to Low</option>
                  <option value="rating">Guest Rating</option>
                </select>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-6">
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredHotels.length === 0 && !error && (
              <div className="bg-white p-12 text-center rounded-xl shadow border border-gray-200">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaSearch className="text-gray-400 text-3xl" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No hotels found</h3>
                <p className="text-gray-500 max-w-md mx-auto mb-6">We couldn't find any properties matching your current filters. Try removing some filters or searching for a different destination.</p>
                <button 
                  onClick={clearFilters}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Hotel Cards */}
            <div className="space-y-6">
              {filteredHotels.map((hotel) => {
                const discount = hotel.is_featured ? 15 : 0;
                const originalPrice = Math.floor(hotel.base_price * (1 + discount/100));

                return (
                  <div key={hotel._id} className="bg-white rounded-xl shadow hover:shadow-xl transition-shadow border border-gray-200 flex flex-col md:flex-row overflow-hidden group">
                    
                    {/* Image Section */}
                    <div className="md:w-1/3 h-56 md:h-auto relative overflow-hidden shrink-0 cursor-pointer">
                      <Link to={`/hotels/${hotel.slug || hotel._id}`}>
                        <img 
                          src={`/images/hotels/${hotel.slug}/hero.jpg`}
                          onError={(e) => { e.target.onerror = null; e.target.src = hotel.photo_url || 'https://via.placeholder.com/800x600?text=Hotel' }}
                          alt={hotel.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                        {hotel.is_featured && (
                          <div className="absolute top-4 left-4 bg-gradient-to-r from-red-600 to-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                            BESTSELLER
                          </div>
                        )}
                        <div className="absolute bottom-4 left-4 text-white">
                          <div className="flex items-center gap-1 mb-1">
                            {Array.from({ length: hotel.star_rating }).map((_, i) => (
                              <FaStar key={i} className="text-yellow-400 text-sm drop-shadow" />
                            ))}
                          </div>
                          <span className="bg-black/50 backdrop-blur-sm text-xs px-2 py-1 rounded border border-white/20 capitalize font-medium tracking-wide">
                            {hotel.hotel_type}
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Content Section */}
                    <div className="p-5 flex-1 flex flex-col relative">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <Link to={`/hotels/${hotel.slug || hotel._id}`}>
                            <h3 className="text-xl font-extrabold text-blue-900 group-hover:text-blue-600 transition-colors truncate">
                              {hotel.name}
                            </h3>
                          </Link>
                          
                          <div className="text-sm text-blue-600 font-semibold flex items-center mt-1 truncate">
                            <Link to={`/hotels?city=${hotel.city}`} className="hover:underline flex items-center">
                              {hotel.city}, {hotel.state}
                            </Link>
                            {hotel.distance_from_center && (
                              <span className="text-gray-500 ml-2 font-medium">• {hotel.distance_from_center}</span>
                            )}
                          </div>
                          
                          {/* Rating Badge */}
                          <div className="flex items-center mt-3 gap-2">
                            <div className="bg-blue-900 text-white font-bold px-2 py-0.5 rounded text-sm flex items-center gap-1 shadow-sm">
                              {hotel.rating ? hotel.rating.toFixed(1) : 'New'} <FaStar className="text-[10px]" />
                            </div>
                            <span className="text-xs font-bold text-gray-800">
                              {hotel.rating >= 4.5 ? 'Excellent' : hotel.rating >= 4.0 ? 'Very Good' : 'Good'}
                            </span>
                            <span className="text-xs text-gray-500">
                              ({hotel.review_count || 0} reviews)
                            </span>
                          </div>

                        </div>

                        {/* Pricing (Desktop Right Side) */}
                        <div className="hidden md:flex flex-col items-end shrink-0 pl-4 border-l border-gray-100 min-w-[140px]">
                          {discount > 0 && (
                            <div className="text-xs font-bold text-red-500 mb-1 bg-red-50 px-2 py-1 rounded inline-block">
                              {discount}% OFF
                            </div>
                          )}
                          <div className="text-gray-400 line-through text-sm font-medium">
                            ₹{originalPrice.toLocaleString('en-IN')}
                          </div>
                          <div className="text-2xl font-extrabold text-gray-900">
                            ₹{hotel.base_price?.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-gray-500 text-right mt-1 font-medium leading-tight">
                            + ₹{Math.floor(hotel.base_price * 0.18).toLocaleString('en-IN')} taxes & fees<br/>
                            1 room per night
                          </div>
                        </div>
                      </div>

                      {/* Amenities */}
                      <div className="mt-auto pt-4 flex items-center flex-wrap gap-x-4 gap-y-2">
                        {hotel.amenities?.slice(0, 4).map((am, idx) => (
                          <div key={idx} className="flex items-center text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-100">
                            <span className="text-blue-600 mr-1.5">{AMENITY_ICONS[am] || <FaCheck />}</span>
                            {am}
                          </div>
                        ))}
                        {hotel.amenities?.length > 4 && (
                          <span className="text-xs font-bold text-blue-600">+{hotel.amenities.length - 4} more</span>
                        )}
                      </div>

                      {/* Pricing & CTA (Mobile Bottom) */}
                      <div className="md:hidden mt-5 pt-4 border-t border-gray-100 flex items-end justify-between">
                        <div>
                          <div className="text-xs font-bold text-red-500 mb-0.5">
                            {discount > 0 ? `${discount}% OFF` : ''}
                          </div>
                          <div className="text-xl font-extrabold text-gray-900">
                            ₹{hotel.base_price?.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[10px] text-gray-500">
                            + taxes & fees
                          </div>
                        </div>
                        <Link 
                          to={`/hotels/${hotel.slug || hotel._id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-bold text-sm shadow-md transition-colors"
                        >
                          View Room
                        </Link>
                      </div>

                    </div>
                    {/* Hover Overlay Button (Desktop) */}
                    <div className="hidden md:flex absolute right-0 bottom-0 h-full opacity-0 group-hover:opacity-100 transition-opacity p-5 items-end justify-end pointer-events-none">
                      <Link 
                        to={`/hotels/${hotel.slug || hotel._id}`}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-xl transition-all pointer-events-auto hover:-translate-y-1"
                      >
                        Choose Room
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
