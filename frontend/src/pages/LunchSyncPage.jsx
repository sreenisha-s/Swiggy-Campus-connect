import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Users, ArrowRight, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { lunchApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const TIME_SLOTS = [
  { value: '', label: 'All Lunch Slots' },
  { value: '12:00 PM - 12:30 PM', label: '12:00 PM – 12:30 PM' },
  { value: '12:30 PM - 1:00 PM', label: '12:30 PM – 1:00 PM' },
  { value: '1:00 PM - 1:30 PM', label: '1:00 PM – 1:30 PM' },
  { value: '1:30 PM - 2:00 PM', label: '1:30 PM – 2:00 PM' },
];

export default function LunchSyncPage() {
  const { student } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();

  const [selectedSlot, setSelectedSlot] = useState('');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchSlots = async (slotFilter = selectedSlot) => {
    setLoading(true);
    setError('');
    try {
      const res = await lunchApi.list(slotFilter ? { slotLabel: slotFilter } : {});
      setSlots(res.data.slots || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load LunchSync slots.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots(selectedSlot);
  }, [selectedSlot]);

  useEffect(() => {
    if (!socket) return;
    const handler = () => fetchSlots(selectedSlot);
    socket.on('lunch_sync_updated', handler);
    return () => socket.off('lunch_sync_updated', handler);
  }, [socket, selectedSlot]);

  const handleJoinSlot = async (slotId) => {
    if (!student) {
      navigate('/login', { state: { from: '/lunchsync' } });
      return;
    }
    setError('');
    setFeedback('');
    try {
      const res = await lunchApi.join(slotId);
      setFeedback(res.data.message);
      navigate(`/groupsaver/${res.data.groupCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to join this lunch slot group.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-600 mb-1">
            Module 3 • LunchSync
          </span>
          <h1 className="text-3xl font-extrabold text-charcoal">Smart Lunch Coordination</h1>
          <p className="text-sm text-gray-600 mt-1">
            Pick your preferred lunch time slot and join hostelmates ordering around the same time.
          </p>
        </div>

        <Link
          to="/groupsaver"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600"
        >
          + Schedule New Lunch Group
        </Link>
      </div>

      {/* Time Slot Selector */}
      <div className="card-surface p-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 mr-2">
          <Clock className="h-4 w-4 text-brand-500" /> Preferred Lunch Window:
        </span>
        {TIME_SLOTS.map((s) => (
          <button
            key={s.value || 'all'}
            onClick={() => setSelectedSlot(s.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              selectedSlot === s.value
                ? 'bg-brand-500 text-white'
                : 'bg-orange-50 text-gray-700 hover:bg-orange-100'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
        <Info className="h-4 w-4 shrink-0 text-amber-600" />
        <span>
          Preparation &amp; delivery windows shown below are <strong>demo estimates</strong> unless
          live Swiggy MCP tracking is enabled.
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}
      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Syncing campus lunch slots..." />
      ) : slots.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-gray-500">
          No LunchSync groups found for this time slot yet. Create a GroupSaver order to start one!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {slots.map((slot) => {
            const grp = slot.groupOrder;
            if (!grp) return null;
            return (
              <div key={slot._id} className="card-surface p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
                      <Clock className="h-3.5 w-3.5" /> {slot.slotLabel}
                    </span>
                    <StatusBadge status={grp.status} />
                  </div>

                  <h3 className="font-bold text-lg text-charcoal">{grp.name}</h3>
                  <p className="text-sm font-semibold text-brand-600">{grp.restaurantName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Zone: {slot.hostelZone} • {grp.deliveryEstimateText}
                  </p>
                  {slot.notes && (
                    <p className="text-xs text-gray-600 mt-2 bg-orange-50/70 p-2.5 rounded-lg">
                      {slot.notes}
                    </p>
                  )}

                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Members ({grp.members.length}/{grp.maxMembers})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.members.map((m) => (
                        <span
                          key={m._id}
                          className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-medium"
                        >
                          {m.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-orange-100 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-gray-500">Combined Total: </span>
                    <strong className="text-charcoal">₹{grp.combinedTotal}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/groupsaver/${grp.groupCode}`}
                      className="px-3.5 py-2 rounded-xl border border-orange-200 text-xs font-bold text-brand-700 hover:bg-orange-50"
                    >
                      Summary
                    </Link>
                    {grp.status === 'open' && grp.members.length < grp.maxMembers && (
                      <button
                        onClick={() => handleJoinSlot(slot._id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600"
                      >
                        <Users className="h-3.5 w-3.5" /> Join Slot <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
