import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Copy,
  Check,
  Plus,
  Trash2,
  Users,
  Lock,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { foodApi, groupApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function GroupOrderDetailsPage() {
  const { code } = useParams();
  const { student } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const fetchGroupAndMenu = async () => {
    try {
      const grpRes = await groupApi.getByCode(code);
      const grp = grpRes.data.group;
      setGroup(grp);

      const menuRes = await foodApi.discover({ restaurantId: grp.restaurantId });
      setMenuItems(menuRes.data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load group order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupAndMenu();
  }, [code]);

  useEffect(() => {
    if (!socket || !code) return;
    socket.emit('join_group', code);
    const handler = (updatedGroup) => {
      if (updatedGroup?.groupCode === code.toUpperCase()) {
        setGroup(updatedGroup);
      }
    };
    socket.on('group_updated', handler);
    return () => {
      socket.emit('leave_group', code);
      socket.off('group_updated', handler);
    };
  }, [socket, code]);

  const copyInviteLink = () => {
    const link = `${window.location.origin}/#/groupsaver/${group.groupCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappInviteUrl = group
    ? `https://wa.me/?text=${encodeURIComponent(
        `Join my Swiggy Campus Connect GroupSaver order "${group.name}" from ${group.restaurantName} (${group.lunchSlot})! Use code ${group.groupCode} or open: ${window.location.origin}/#/groupsaver/${group.groupCode}`
      )}`
    : '#';

  const handleJoin = async () => {
    if (!student) {
      navigate('/login', { state: { from: `/groupsaver/${code}` } });
      return;
    }
    setError('');
    try {
      const res = await groupApi.join(code);
      setGroup(res.data.group);
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not join group.');
    }
  };

  const handleAddItem = async (itemId) => {
    setError('');
    setMessage('');
    try {
      const res = await groupApi.addItem(code, { itemId, quantity: 1 });
      setGroup(res.data.group);
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add item.');
    }
  };

  const handleRemoveItem = async (itemSubId) => {
    setError('');
    try {
      const res = await groupApi.removeItem(code, itemSubId);
      setGroup(res.data.group);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item.');
    }
  };

  const handleStatusChange = async (status) => {
    setError('');
    setMessage('');
    try {
      const res = await groupApi.updateStatus(code, status);
      setGroup(res.data.group);
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update group status.');
    }
  };

  const handleSplitModeChange = async (splitMode) => {
    if (!student) {
      navigate('/login', { state: { from: `/groupsaver/${code}` } });
      return;
    }
    setError('');
    setMessage('');
    try {
      const res = await groupApi.updateSplit(code, splitMode);
      setGroup(res.data.group);
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change split mode.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading GroupSaver order..." />;
  if (!group) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-lg font-bold text-charcoal">{error || 'Group not found'}</p>
      </div>
    );
  }

  const isMember =
    student && group.members.some((m) => String(m.student) === String(student._id));
  const isHost = student && String(group.creator) === String(student._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header */}
      <div className="card-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="text-xs font-extrabold px-3 py-1 rounded-lg bg-brand-500 text-white">
              CODE: {group.groupCode}
            </span>
            <StatusBadge status={group.status} />
            <span className="text-xs font-semibold text-gray-500">
              {group.members.length}/{group.maxMembers} students
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-charcoal">{group.name}</h1>
          <p className="text-sm text-gray-600 mt-1">
            <strong className="text-brand-600">{group.restaurantName}</strong> • Lunch Slot:{' '}
            {group.lunchSlot} • Drop: {group.hostelLocation}
          </p>
          <p className="text-xs text-gray-500 mt-1">{group.deliveryEstimateText}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={copyInviteLink}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-orange-200 bg-orange-50 text-brand-700 font-semibold text-sm hover:bg-orange-100"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Invite Link Copied!' : 'Copy Invite Link'}
          </button>

          <a
            href={whatsappInviteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700"
          >
            Share on WhatsApp
          </a>

          {!isMember && group.status === 'open' && (
            <button
              onClick={handleJoin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600"
            >
              <Users className="h-4 w-4" /> Join Group
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}
      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Add Items from Group's Restaurant */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card-surface p-5">
            <h2 className="font-bold text-lg text-charcoal mb-1">
              Menu from {group.restaurantName}
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              {isMember
                ? 'Click + Add to add items to your personal portion of the group order.'
                : 'Join this group first to add your food items.'}
            </p>

            <div className="space-y-3">
              {menuItems.map((item) => (
                <div
                  key={item.itemId}
                  className="p-4 rounded-xl border border-orange-100 bg-[#FFFBF7] flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                        }`}
                      />
                      <h3 className="font-bold text-sm text-charcoal">{item.name}</h3>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                    <p className="text-xs font-bold text-brand-600 mt-1.5">
                      Menu Price: ₹{item.menuPrice}
                    </p>
                  </div>

                  <button
                    onClick={() => handleAddItem(item.itemId)}
                    disabled={!isMember || group.status !== 'open'}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Member Breakdown & Transparent Summary */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-surface p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-bold text-lg text-charcoal">Member Subtotals &amp; Split</h2>
              <div className="inline-flex rounded-xl bg-orange-50 p-1 border border-orange-200">
                <button
                  type="button"
                  onClick={() => handleSplitModeChange('item')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    (group.splitMode || 'item') === 'item'
                      ? 'bg-brand-500 text-white shadow-xs'
                      : 'text-gray-700 hover:text-brand-600'
                  }`}
                >
                  Split by Item
                </button>
                <button
                  type="button"
                  onClick={() => handleSplitModeChange('equal')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    group.splitMode === 'equal'
                      ? 'bg-brand-500 text-white shadow-xs'
                      : 'text-gray-700 hover:text-brand-600'
                  }`}
                >
                  Split Equally
                </button>
              </div>
            </div>
            <p className="text-[11px] text-gray-500">
              {group.splitMode === 'equal'
                ? `Equal Split: Combined group total (₹${group.combinedTotal}) is divided equally across all ${group.members.length} members.`
                : 'Item Split: Each student pays for their own added items + an equal share of delivery & platform fees.'}
            </p>

            <div className="space-y-3">
              {group.members.map((member) => (
                <div
                  key={member._id}
                  className="p-3.5 rounded-xl border border-orange-100 bg-[#FFFBF7]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-charcoal">
                      {member.name}{' '}
                      {member.isHost && (
                        <span className="text-[11px] font-semibold text-brand-600">(Host)</span>
                      )}
                    </span>
                    <span className="text-xs font-bold text-brand-600">
                      Payable: ₹{member.totalPayable}
                    </span>
                  </div>

                  {member.items.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No items added yet.</p>
                  ) : (
                    <ul className="space-y-1.5 mb-2">
                      {member.items.map((it) => (
                        <li
                          key={it._id}
                          className="flex items-center justify-between text-xs text-gray-700"
                        >
                          <span>
                            {it.quantity}× {it.name} (₹{it.menuPrice * it.quantity})
                          </span>
                          {student &&
                            String(member.student) === String(student._id) &&
                            group.status === 'open' && (
                              <button
                                onClick={() => handleRemoveItem(it._id)}
                                className="text-red-500 hover:text-red-700 p-1"
                                title="Remove item"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="text-[11px] text-gray-500 flex justify-between border-t border-orange-100 pt-1.5">
                    <span>Items: ₹{member.subtotal}</span>
                    <span>Fee Share: ₹{member.deliveryShare}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Combined Group Total + Solo vs Group Fee Comparison */}
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs space-y-1">
              <p className="font-bold text-emerald-900">Transparent Fee-Split Impact (Demo)</p>
              <div className="flex justify-between text-emerald-800">
                <span>If ordered solo (Delivery + Fee):</span>
                <span>₹{group.deliveryCharge + group.platformFee} per student</span>
              </div>
              <div className="flex justify-between text-emerald-900 font-bold">
                <span>Split across {Math.max(group.members.length, 1)} member(s):</span>
                <span>
                  ₹
                  {Math.round(
                    ((group.deliveryCharge + group.platformFee) /
                      Math.max(group.members.filter((m) => m.items.length > 0).length || group.members.length, 1)) *
                      100
                  ) / 100}{' '}
                  per student
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Combined Items Subtotal</span>
                <span className="font-semibold">₹{group.itemsSubtotal}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Delivery + Platform Fee (Split)</span>
                <span>₹{group.deliveryCharge + group.platformFee}</span>
              </div>
              <div className="flex justify-between text-gray-500 text-xs">
                <span>Verified Swiggy Discount</span>
                <span>₹{group.discountAmount}</span>
              </div>
              <div className="border-t border-orange-200 pt-2 flex justify-between font-extrabold text-base text-charcoal">
                <span>Combined Group Total</span>
                <span className="text-brand-600">₹{group.combinedTotal}</span>
              </div>
            </div>

            <div className="text-xs text-gray-500 flex items-start gap-2">
              <Info className="h-4 w-4 text-brand-500 shrink-0 mt-0.5" />
              <span>{group.discountNote}</span>
            </div>

            {/* Host Controls / Confirmation Screen */}
            {isHost && group.status === 'open' && (
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => handleStatusChange('locked')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 font-bold text-xs hover:bg-amber-100"
                >
                  <Lock className="h-3.5 w-3.5" /> Lock Cart
                </button>
                <button
                  onClick={() => handleStatusChange('confirmed')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-brand-500 text-white font-bold text-xs hover:bg-brand-600"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Summary
                </button>
              </div>
            )}

            {isHost && group.status === 'locked' && (
              <button
                onClick={() => handleStatusChange('confirmed')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600"
              >
                <CheckCircle2 className="h-4 w-4" /> Confirm Group Order Summary
              </button>
            )}

            {group.status === 'confirmed' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                <p className="font-bold text-sm">Group Order Summary Confirmed (Prototype)</p>
                <p>
                  All member totals are finalized. Live Swiggy checkout is not executed in demo
                  mode without authorized Swiggy Food MCP OAuth.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
