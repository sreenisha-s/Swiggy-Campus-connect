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
  Tag,
  Wallet,
} from 'lucide-react';
import { foodApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';
import LoadingSpinner from '../components/LoadingSpinner';
import CampusMapCard from '../components/CampusMapCard';
import QuickOrderModal from '../components/QuickOrderModal';

const CAMPUS_NAME = 'Bannari Amman Institute of Technology';

const BUDGET_RANGES = [
  { value: '', label: 'All (Up to ₹500)' },
  { value: '100-150', label: '₹100 – ₹150' },
  { value: '150-200', label: '₹150 – ₹200' },
  { value: '200-300', label: '₹200 – ₹300' },
  { value: '300-500', label: '₹300 – ₹500' },
];

const STUDENT_MODES = [
  { id: 'all', label: 'All Cravings', query: '', maxTotal: '' },
  { id: 'exam', label: 'Exam Night Fuel', query: 'maggi coffee sandwich omelette', maxTotal: '120' },
  { id: 'postlab', label: 'Post-Lab Hungry', query: 'biryani parotta chicken rice', maxTotal: '250' },
  { id: 'messskip', label: 'Mess-Skip Saver', query: 'meals tiffin dosa', maxTotal: '130' },
  { id: 'squad', label: 'Squad Feast', query: 'combo feast', maxTotal: '500' },
];

export default function BudgetBitePage() {
  const { student } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [spotType, setSpotType] = useState('all'); // 'all' | 'canteen' | 'hotel'
  const [activeMode, setActiveMode] = useState('all');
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
  const [orderItem, setOrderItem] = useState(null);

  const fetchMeals = async (overrides = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        college: CAMPUS_NAME,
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
    fetchMeals({ dietary: nextDietary, maxTotal: nextMax, query });
  };

  const handleAddToGroup = (item) => {
    navigate(`/groupsaver?restaurantId=${item.restaurantId}&itemId=${item.itemId}`);
  };

  const applyStudentMode = (mode) => {
    setActiveMode(mode.id);
    setBudgetRange('');
    setMaxTotal(mode.maxTotal);
    setQuery(mode.query);
    setSelectedRestaurantId('');
    fetchMeals({
      query: mode.query,
      maxTotal: mode.maxTotal,
      budgetRange: '',
      restaurantId: '',
    });
  };

  const filteredSpots = nearbyHotels.filter((h) => {
    if (spotType === 'canteen') return h.isCanteen;
    if (spotType === 'hotel') return !h.isCanteen;
    return true;
  });

  const filteredItems = items.filter((it) => {
    if (spotType === 'canteen') return it.isCanteen;
    if (spotType === 'hotel') return !it.isCanteen;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
            <MapPin className="h-3.5 w-3.5" /> {CAMPUS_NAME}
          </span>
          <h1 className="text-3xl font-extrabold text-charcoal">
            Order Food, Canteens &amp; Nearby Hotels
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Click <strong>Order Now</strong> on any dish for 1-tap ordering with Campus Coupons &amp; Wallet Cashback.
          </p>
        </div>

        {meta && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{meta.disclaimer}</span>
          </div>
        )}
      </div>

      {/* Campus Coupons & Wallet Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-brand-50 to-orange-50 border border-orange-200 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-brand-500 text-white flex items-center justify-center shrink-0">
            <Tag className="h-4 w-4" />
          </div>
          <div className="text-xs">
            <p className="font-extrabold text-charcoal">
              FIRSTBIT30 <span className="text-brand-600">• ₹30 Off 1st Order</span>
            </p>
            <p className="text-gray-600">Valid on first campus order ≥ ₹100 (Demo)</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Wallet className="h-4 w-4" />
          </div>
          <div className="text-xs">
            <p className="font-extrabold text-charcoal">
              REPEAT10 <span className="text-emerald-700">• 10% Wallet Cashback</span>
            </p>
            <p className="text-gray-600">
              Repeat orders save to Wallet (Bal: ₹{student?.walletBalance ?? 0})
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="text-xs">
            <p className="font-extrabold text-charcoal">
              CANTEEN10 <span className="text-purple-700">• ₹10 Off Canteens</span>
            </p>
            <p className="text-gray-600">On BIT Canteen &amp; Cafeteria orders ≥ ₹60</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout: Left = Filters, Canteens/Hotels & Food | Right = College Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Spot Type Tabs + Student Mood Modes */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All Spots (Canteens + Hotels)' },
                { id: 'canteen', label: 'College Canteens & Cafeteria' },
                { id: 'hotel', label: 'Nearby Hotels' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSpotType(tab.id);
                    setSelectedRestaurantId('');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    spotType === tab.id
                      ? 'bg-charcoal text-white shadow-sm'
                      : 'bg-white border border-orange-100 text-gray-700 hover:bg-orange-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 mr-1">
                Campus Moods:
              </span>
              {STUDENT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => applyStudentMode(m)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    activeMode === m.id
                      ? 'bg-brand-500 text-white border-brand-500 shadow-xs'
                      : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Budget Filters */}
          <div className="card-surface p-5 space-y-4">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4 relative">
                <IndianRupee className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="30"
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

              <div className="sm:col-span-5 relative">
                <Search className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. 'maggi', 'veg meals', or 'biryani'"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="sm:col-span-3 flex gap-2">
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

          {/* Canteens & Nearby Hotels */}
          {filteredSpots.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg text-charcoal flex items-center gap-2">
                  <Store className="h-5 w-5 text-brand-500" />
                  Tap a Canteen or Hotel to Filter (Demo)
                </h2>
                {selectedRestaurantId && (
                  <button
                    onClick={() => setSelectedRestaurantId('')}
                    className="text-xs font-bold text-brand-600 hover:underline"
                  >
                    Show All Spots
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredSpots.map((hotel) => {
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
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="font-bold text-sm text-charcoal truncate">{hotel.name}</p>
                        {hotel.isCanteen && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
                            Canteen
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 truncate">{hotel.cuisine}</p>
                      {hotel.timings && (
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">
                          {hotel.priceRange ? `${hotel.priceRange} • ` : ''}
                          {hotel.timings}
                        </p>
                      )}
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
            <LoadingSpinner label="Finding affordable meals..." />
          ) : filteredItems.length === 0 ? (
            <div className="card-surface p-12 text-center">
              <p className="font-bold text-lg text-charcoal mb-1">No matching meals found</p>
              <p className="text-sm text-gray-500">
                Try switching to All Spots or increasing your max amount (up to ₹500).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredItems.map((item) => (
                <FoodCard
                  key={item.itemId}
                  item={item}
                  onOrderNow={(it) => setOrderItem(it)}
                  onAddToGroup={handleAddToGroup}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Sticky College Map */}
        <div className="lg:col-span-4 lg:sticky lg:top-20">
          <CampusMapCard hotels={nearbyHotels} />
        </div>
      </div>

      {orderItem && (
        <QuickOrderModal item={orderItem} onClose={() => setOrderItem(null)} />
      )}
    </div>
  );
}
