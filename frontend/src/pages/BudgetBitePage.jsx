import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Sparkles,
  SlidersHorizontal,
  Info,
  AlertCircle,
  MapPin,
  Store,
  IndianRupee,
} from 'lucide-react';
import { foodApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import LoadingSpinner from '../components/LoadingSpinner';

const BUDGET_RANGES = [
  { value: '', label: 'All (Up to ₹500)' },
  { value: '100-150', label: '₹100 – ₹150' },
  { value: '150-200', label: '₹150 – ₹200' },
  { value: '200-300', label: '₹200 – ₹300' },
  { value: '300-500', label: '₹300 – ₹500' },
];

const POPULAR_COLLEGES = [
  'Bannari Amman Institute of Technology',
  'Kongu Engineering College',
  'PSG College of Technology',
  'Karpagam College',
  'Sri Krishna College of Technology',
  'NIT Surathkal',
  'NIT Trichy',
  'IIT Bombay',
  'VIT Vellore',
  'BITS Pilani',
  'SRM Chennai',
  'Delhi University',
];

export default function BudgetBitePage() {
  const { student } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [college, setCollege] = useState(
    searchParams.get('college') || student?.college || 'Bannari Amman Institute of Technology'
  );
  const [budgetRange, setBudgetRange] = useState(searchParams.get('budgetRange') || '');
  const [maxTotal, setMaxTotal] = useState(searchParams.get('maxTotal') || '');
  const [dietary, setDietary] = useState(searchParams.get('dietary') || 'all');
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');

  const [items, setItems] = useState([]);
  const [nearbyHotels, setNearbyHotels] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMeals = async (overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        college: overrides.college ?? college,
        budgetRange: overrides.budgetRange ?? budgetRange,
        maxTotal: overrides.maxTotal ?? maxTotal,
        dietary: overrides.dietary ?? dietary,
        query: overrides.query ?? query,
        restaurantId: overrides.restaurantId ?? selectedRestaurantId,
      };
      const res = await foodApi.discover(params);
      setItems(res.data.items || []);
      setNearbyHotels(res.data.nearbyHotels || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load BudgetBite meals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, [budgetRange, dietary, selectedRestaurantId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const lower = query.toLowerCase();
    let nextDietary = dietary;
    let nextMax = maxTotal;
    if (/\bveg\b|vegetarian/i.test(lower) && !/non[-\s]?veg/i.test(lower)) {
      nextDietary = 'veg';
      setDietary('veg');
    } else if (/non[-\s]?veg|chicken|egg/i.test(lower)) {
      nextDietary = 'non-veg';
      setDietary('non-veg');
    }
    const priceMatch = lower.match(/(?:under|below|₹|rs\.?)\s*(\d{2,4})/);
    if (priceMatch) {
      const capped = String(Math.min(500, Number(priceMatch[1])));
      nextMax = capped;
      setMaxTotal(capped);
      setBudgetRange('');
    }
    fetchMeals({ dietary: nextDietary, maxTotal: nextMax, query, college });
  };

  const handleAddToGroup = (item) => {
    navigate(`/groupsaver?restaurantId=${item.restaurantId}&itemId=${item.itemId}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
            Module 1 • BudgetBite
          </span>
          <h1 className="text-3xl font-extrabold text-charcoal">
            Affordable Food &amp; Nearby Hotels
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Enter your college name and budget (up to ₹500) to see nearby hotels and meals sorted
            by lowest <strong>total payable</strong>.
          </p>
        </div>

        {meta && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{meta.disclaimer}</span>
          </div>
        )}
      </div>

      {/* College Name, Budget Amount & Search Filters */}
      <div className="card-surface p-5 space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* College Input */}
          <div className="md:col-span-4 relative">
            <MapPin className="h-4 w-4 text-brand-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              list="campus-colleges"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="Enter your College / Campus name"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
            <datalist id="campus-colleges">
              {POPULAR_COLLEGES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          {/* Custom Amount up to 500 */}
          <div className="md:col-span-3 relative">
            <IndianRupee className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min="50"
              max="500"
              value={maxTotal}
              onChange={(e) => {
                setBudgetRange('');
                setMaxTotal(e.target.value);
              }}
              placeholder="Max Amount (up to ₹500)"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Natural Language Query */}
          <div className="md:col-span-3 relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. 'Veg lunch under ₹350'"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 transition-colors"
            >
              <Sparkles className="h-4 w-4" /> Find
            </button>
            {(query || maxTotal || budgetRange || dietary !== 'all' || selectedRestaurantId) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setMaxTotal('');
                  setBudgetRange('');
                  setDietary('all');
                  setSelectedRestaurantId('');
                  fetchMeals({
                    query: '',
                    maxTotal: '',
                    budgetRange: '',
                    dietary: 'all',
                    restaurantId: '',
                  });
                }}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Reset
              </button>
            )}
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          {/* Budget Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Budget:
            </span>
            {BUDGET_RANGES.map((b) => (
              <button
                key={b.value || 'all'}
                type="button"
                onClick={() => {
                  setMaxTotal('');
                  setBudgetRange(b.value);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  budgetRange === b.value && !maxTotal
                    ? 'bg-brand-500 text-white'
                    : 'bg-orange-50 text-gray-700 hover:bg-orange-100'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          {/* Dietary Filter */}
          <div className="flex items-center gap-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'veg', label: 'Veg Only' },
              { value: 'non-veg', label: 'Non-Veg' },
            ].map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setDietary(d.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  dietary === d.value
                    ? 'bg-charcoal text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Nearby Hotels Based on College Location */}
      {nearbyHotels.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-charcoal flex items-center gap-2">
              <Store className="h-5 w-5 text-brand-500" />
              Nearby Hotels &amp; Kitchens near {college || 'Campus'} (Demo)
            </h2>
            {selectedRestaurantId && (
              <button
                onClick={() => setSelectedRestaurantId('')}
                className="text-xs font-bold text-brand-600 hover:underline"
              >
                Show All Hotels
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {nearbyHotels.map((hotel) => {
              const isSelected = selectedRestaurantId === hotel.restaurantId;
              return (
                <button
                  key={hotel.restaurantId}
                  type="button"
                  onClick={() =>
                    setSelectedRestaurantId(isSelected ? '' : hotel.restaurantId)
                  }
                  className={`text-left p-3.5 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-brand-50 border-brand-500 shadow-sm'
                      : 'bg-white border-orange-100 hover:border-brand-300'
                  }`}
                >
                  <p className="font-bold text-sm text-charcoal truncate">{hotel.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{hotel.cuisine}</p>
                  {(hotel.rating || hotel.timings) && (
                    <p className="text-[10px] text-gray-400 truncate mt-0.5">
                      {hotel.rating ? `★ ${hotel.rating} • ` : ''}
                      {hotel.priceRange ? `${hotel.priceRange} • ` : ''}
                      {hotel.timings}
                    </p>
                  )}
                  <p className="text-[11px] text-brand-600 font-semibold mt-1.5 flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{hotel.campusDistance}</span>
                  </p>
                  <div className="mt-2 pt-2 border-t border-orange-100 flex items-center justify-between text-[11px]">
                    <span className="text-gray-600">
                      {hotel.matchingItemsCount} dish{hotel.matchingItemsCount === 1 ? '' : 'es'}
                    </span>
                    {hotel.lowestTotalPayable ? (
                      <span className="font-bold text-emerald-700">
                        From ₹{hotel.lowestTotalPayable}
                      </span>
                    ) : (
                      <span className="text-gray-400">No match</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Finding affordable meals near your college..." />
      ) : items.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <p className="font-bold text-lg text-charcoal mb-1">No matching meals found</p>
          <p className="text-sm text-gray-500">
            Try increasing your max amount (up to ₹500) or selecting All Hotels.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <FoodCard key={item.itemId} item={item} onAddToGroup={handleAddToGroup} />
          ))}
        </div>
      )}
    </div>
  );
}
