import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Clock, Wallet, Sparkles, ArrowRight, Plus, Store, MapPin, Award, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { foodApi, orderApi, studentApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import CampusMapCard from '../components/CampusMapCard';

export default function DashboardPage() {
  const { student } = useAuth();
  const [summary, setSummary] = useState(null);
  const [nearbyHotels, setNearbyHotels] = useState([]);
  const [offersData, setOffersData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      studentApi.getDashboard(),
      foodApi.restaurants({ college: student?.college || '' }),
      orderApi.getOffers().catch(() => null),
    ])
      .then(([dashRes, restRes, offersRes]) => {
        setSummary(dashRes.data.summary);
        setNearbyHotels(restRes.data.restaurants || []);
        if (offersRes?.data) setOffersData(offersRes.data);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load dashboard.'))
      .finally(() => setLoading(false));
  }, [student?.college, student?.walletBalance, student?.rewardPoints]);

  if (loading) return <LoadingSpinner label="Loading your campus dashboard..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="card-surface p-6 sm:p-8 bg-gradient-to-r from-brand-500 to-brand-600 text-white border-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-100">
              {student?.college} • {student?.hostel} • Room {student?.roomNumber}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Welcome back, {student?.name}!
            </h1>
            <p className="text-sm text-orange-100 mt-1">
              Default Budget: ₹{student?.defaultBudget} • Preferred Lunch:{' '}
              {student?.preferredLunchSlot}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/budgetbite"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-600 font-bold text-sm hover:bg-orange-50"
            >
              <Wallet className="h-4 w-4" /> Browse BudgetBite
            </Link>
            <Link
              to="/groupsaver"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-charcoal text-white font-bold text-sm hover:bg-black/80"
            >
              <Plus className="h-4 w-4" /> Start GroupSaver
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card-surface p-5 bg-emerald-50/60 border-emerald-200">
          <div className="flex items-center justify-between text-emerald-800 text-xs font-semibold mb-2">
            <span>CAMPUS WALLET</span>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-900">
            ₹{student?.walletBalance ?? 0}
          </p>
          <p className="text-[11px] text-emerald-700 mt-1">
            Repeat orders earn 10% cashback
          </p>
        </div>

        <div className="card-surface p-5 bg-purple-50/60 border-purple-200">
          <div className="flex items-center justify-between text-purple-800 text-xs font-semibold mb-2">
            <span>STUDENT REWARDS</span>
            <Award className="h-4 w-4 text-purple-600" />
          </div>
          <p className="text-3xl font-extrabold text-purple-900">
            {student?.rewardPoints ?? 0} pts
          </p>
          <p className="text-[11px] text-purple-700 mt-1">
            Tier: <strong>{offersData?.wallet?.tier?.name || 'Freshers Bite'}</strong>
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold mb-2">
            <span>MY GROUP ORDERS</span>
            <Users className="h-4 w-4 text-brand-500" />
          </div>
          <p className="text-3xl font-extrabold text-charcoal">{summary?.myGroupsCount || 0}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold mb-2">
            <span>TODAY&apos;S LUNCHSYNC SLOTS</span>
            <Clock className="h-4 w-4 text-brand-500" />
          </div>
          <p className="text-3xl font-extrabold text-charcoal">{summary?.todaySlotsCount || 0}</p>
        </div>
      </div>

      {/* Coupons & Wallet History */}
      {offersData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 card-surface p-6 space-y-3">
            <h2 className="font-bold text-lg text-charcoal flex items-center gap-2">
              <Tag className="h-5 w-5 text-brand-500" /> Available Campus Coupons (Demo)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {offersData.offers.map((offer) => (
                <div
                  key={offer.code}
                  className="p-3.5 rounded-xl border border-orange-100 bg-[#FFFBF7]"
                >
                  <span className="inline-block text-xs font-extrabold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 mb-1.5">
                    {offer.code}
                  </span>
                  <p className="font-bold text-xs text-charcoal">{offer.title}</p>
                  <p className="text-[11px] text-gray-500 mt-1">{offer.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 card-surface p-6 space-y-3">
            <h2 className="font-bold text-lg text-charcoal flex items-center gap-2">
              <Wallet className="h-5 w-5 text-emerald-600" /> Recent Wallet Savings
            </h2>
            {offersData.wallet?.walletHistory?.length ? (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {offersData.wallet.walletHistory.map((tx, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#FFFBF7] border border-orange-100"
                  >
                    <span className="text-gray-700 truncate pr-2">{tx.title}</span>
                    <span
                      className={`font-bold shrink-0 ${
                        tx.type === 'credit' ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {tx.type === 'credit' ? `+₹${tx.amount}` : `-₹${tx.amount}`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 py-4">
                Place your first 1-tap order in BudgetBite to earn Wallet Cashback &amp; Reward Points!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Detected Nearby Hotels + Right-Side College Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-charcoal flex items-center gap-2">
              <Store className="h-5 w-5 text-brand-500" />
              Nearby Hotels — Bannari Amman Institute of Technology
            </h2>
            <Link
              to="/budgetbite"
              className="text-xs font-bold text-brand-600 hover:underline inline-flex items-center gap-1"
            >
              Explore Menus <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {nearbyHotels.map((hotel) => (
              <Link
                key={hotel.restaurantId}
                to="/budgetbite"
                className="p-4 rounded-xl border border-orange-100 bg-[#FFFBF7] hover:border-brand-300 transition-colors"
              >
                <span className="font-bold text-sm text-charcoal block truncate">{hotel.name}</span>
                <p className="text-xs text-gray-500 truncate mt-0.5">{hotel.cuisine}</p>
                {hotel.timings && (
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">
                    {hotel.priceRange ? `${hotel.priceRange} • ` : ''}{hotel.timings}
                  </p>
                )}
                <p className="text-[11px] text-brand-600 font-semibold mt-2 flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{hotel.campusDistance}</span>
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <CampusMapCard hotels={nearbyHotels} />
        </div>
      </div>

      {/* Active Groups & LunchSync */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-charcoal">Your GroupSaver Orders</h2>
            <Link to="/groupsaver" className="text-xs font-bold text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          {summary?.myGroups?.length ? (
            <div className="space-y-3">
              {summary.myGroups.map((g) => (
                <Link
                  key={g._id}
                  to={`/groupsaver/${g.groupCode}`}
                  className="block p-4 rounded-xl border border-orange-100 hover:border-brand-300 bg-[#FFFBF7] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-sm text-charcoal">{g.name}</span>
                    <StatusBadge status={g.status} />
                  </div>
                  <div className="text-xs text-gray-500 flex items-center justify-between">
                    <span>
                      Code: <strong className="text-brand-600">{g.groupCode}</strong> •{' '}
                      {g.restaurantName}
                    </span>
                    <span className="font-semibold text-charcoal">
                      ₹{g.combinedTotal} ({g.members.length}/{g.maxMembers})
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-500 py-6 text-center">
              You haven&apos;t joined a group order yet.{' '}
              <Link to="/groupsaver" className="text-brand-600 font-semibold hover:underline">
                Create or join one!
              </Link>
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-charcoal">Today&apos;s LunchSync Windows</h2>
            <Link to="/lunchsync" className="text-xs font-bold text-brand-600 hover:underline">
              Coordinate Lunch
            </Link>
          </div>
          {summary?.todaySlots?.length ? (
            <div className="space-y-3">
              {summary.todaySlots.map((slot) => (
                <div
                  key={slot._id}
                  className="p-4 rounded-xl border border-orange-100 bg-[#FFFBF7] flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="inline-block text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md mb-1">
                      {slot.slotLabel}
                    </span>
                    <p className="font-bold text-sm text-charcoal">
                      {slot.groupOrder?.name || 'Campus Lunch Group'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {slot.groupOrder?.restaurantName} • {slot.hostelZone}
                    </p>
                  </div>
                  {slot.groupOrder?.groupCode && (
                    <Link
                      to={`/groupsaver/${slot.groupOrder.groupCode}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline shrink-0"
                    >
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 py-6 text-center">
              No lunch slots scheduled yet today.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
