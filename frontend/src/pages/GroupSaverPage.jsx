import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Users, PlusCircle, KeyRound, ArrowRight, AlertCircle } from 'lucide-react';
import { foodApi, groupApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const LUNCH_SLOTS = [
  '12:00 PM - 12:30 PM',
  '12:30 PM - 1:00 PM',
  '1:00 PM - 1:30 PM',
  '1:30 PM - 2:00 PM',
];

export default function GroupSaverPage() {
  const { student } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [restaurants, setRestaurants] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [joinCode, setJoinCode] = useState('');
  const [createForm, setCreateForm] = useState({
    name: '',
    restaurantId: searchParams.get('restaurantId') || '',
    lunchSlot: '12:30 PM - 1:00 PM',
    hostelLocation: student?.hostel || 'Hostel Block B Gate',
    maxMembers: 5,
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [restRes, grpRes] = await Promise.all([
        foodApi.restaurants({ college: student?.college || '' }),
        groupApi.list({ status: 'open' }),
      ]);
      const restList = restRes.data.restaurants || [];
      setRestaurants(restList);
      setGroups(grpRes.data.groups || []);
      if (!createForm.restaurantId && restList.length > 0) {
        setCreateForm((prev) => ({ ...prev, restaurantId: restList[0].restaurantId }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load GroupSaver data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!student) {
      navigate('/login', { state: { from: '/groupsaver' } });
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await groupApi.create(createForm);
      const created = res.data.group;
      const preselectedItem = searchParams.get('itemId');
      if (preselectedItem) {
        await groupApi.addItem(created.groupCode, { itemId: preselectedItem, quantity: 1 }).catch(() => {});
      }
      navigate(`/groupsaver/${created.groupCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create group.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    if (!student) {
      navigate('/login', { state: { from: `/groupsaver/${joinCode.trim().toUpperCase()}` } });
      return;
    }
    setError('');
    try {
      const code = joinCode.trim().toUpperCase();
      await groupApi.join(code);
      navigate(`/groupsaver/${code}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not join group with that code.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
          Module 2 • GroupSaver
        </span>
        <h1 className="text-3xl font-extrabold text-charcoal">Group Food Ordering (3–5 Friends)</h1>
        <p className="text-sm text-gray-600 mt-1">
          Create a group order, share a 6-character code, and split delivery &amp; platform fees transparently.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Group Form */}
        <div className="lg:col-span-7 card-surface p-6">
          <h2 className="font-bold text-lg text-charcoal flex items-center gap-2 mb-4">
            <PlusCircle className="h-5 w-5 text-brand-500" /> Create a New Group Order
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Group Name
                </label>
                <input
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  placeholder="e.g. Hostel B Lunch Squad"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Select Restaurant (Demo Catalog)
                </label>
                <select
                  value={createForm.restaurantId}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, restaurantId: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                >
                  {restaurants.map((r) => (
                    <option key={r.restaurantId} value={r.restaurantId}>
                      {r.name} (Delivery ₹{r.deliveryCharge})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Lunch Time Slot
                </label>
                <select
                  value={createForm.lunchSlot}
                  onChange={(e) => setCreateForm({ ...createForm, lunchSlot: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                >
                  {LUNCH_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Hostel Drop Point
                </label>
                <input
                  value={createForm.hostelLocation}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, hostelLocation: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Group Size (3–5)
                </label>
                <select
                  value={createForm.maxMembers}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, maxMembers: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                >
                  <option value={3}>3 Students</option>
                  <option value={4}>4 Students</option>
                  <option value={5}>5 Students</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 disabled:opacity-60 transition-colors"
            >
              {submitting
                ? 'Creating Group...'
                : student
                ? 'Create Group & Get Invite Code'
                : 'Sign In to Create Group'}
            </button>
          </form>
        </div>

        {/* Join by Code */}
        <div className="lg:col-span-5 card-surface p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-lg text-charcoal flex items-center gap-2 mb-2">
              <KeyRound className="h-5 w-5 text-brand-500" /> Join via Invite Code
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Got a 6-character code from a friend (like <strong className="text-charcoal">CMP123</strong>)? Enter it below to join their cart.
            </p>
            <form onSubmit={handleJoinByCode} className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g. CMP123)"
                maxLength={8}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm uppercase font-bold tracking-wider focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-charcoal text-white font-bold text-sm hover:bg-black/80"
              >
                Join
              </button>
            </form>
          </div>

          <div className="mt-6 rounded-xl bg-orange-50/80 border border-orange-100 p-3.5 text-xs text-gray-600">
            <strong>Transparency Note:</strong> GroupSaver splits delivery &amp; platform fees
            equally among participating members. No Swiggy promotional discount is claimed unless
            verified via live MCP.
          </div>
        </div>
      </div>

      {/* Open Campus Groups */}
      <div className="space-y-4">
        <h2 className="font-bold text-xl text-charcoal flex items-center gap-2">
          <Users className="h-5 w-5 text-brand-500" /> Open Campus Groups
        </h2>

        {loading ? (
          <LoadingSpinner label="Loading open groups..." />
        ) : groups.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-gray-500">
            No open groups right now. Create one above to get started!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((g) => (
              <div key={g._id} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700">
                      {g.groupCode}
                    </span>
                    <StatusBadge status={g.status} />
                  </div>
                  <h3 className="font-bold text-base text-charcoal">{g.name}</h3>
                  <p className="text-xs font-semibold text-brand-600 mt-0.5">{g.restaurantName}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Slot: {g.lunchSlot} • {g.hostelLocation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-orange-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-600">
                    {g.members.length}/{g.maxMembers} students • ₹{g.combinedTotal} total
                  </span>
                  <Link
                    to={`/groupsaver/${g.groupCode}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
                  >
                    View Group <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
