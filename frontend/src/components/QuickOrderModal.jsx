import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Tag,
  Wallet,
  Award,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../services/api';

export default function QuickOrderModal({ item, onClose }) {
  const { student, demoLogin, refreshStudent } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [couponCode, setCouponCode] = useState(() => {
    if (student && !student.firstOrderUsed && item.menuPrice >= 100) return 'FIRSTBIT30';
    if (item.isCanteen && item.menuPrice >= 60) return 'CANTEEN10';
    return 'REPEAT10';
  });
  const [useWallet, setUseWallet] = useState(false);
  const [deliveryNote, setDeliveryNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  if (!item) return null;

  const menuSubtotal = item.menuPrice * quantity;
  const deliveryCharge = item.deliveryCharge ?? 0;
  const platformFee = item.platformFee ?? 2;
  const grossTotal = menuSubtotal + deliveryCharge + platformFee;

  let previewDiscount = 0;
  if (couponCode === 'FIRSTBIT30' && !student?.firstOrderUsed && menuSubtotal >= 100) {
    previewDiscount = 30;
  } else if (couponCode === 'CANTEEN10' && item.isCanteen && menuSubtotal >= 60) {
    previewDiscount = 10;
  }

  const afterCoupon = Math.max(0, grossTotal - previewDiscount);
  const walletAvail = Number(student?.walletBalance || 0);
  const previewWalletUsed = useWallet ? Math.min(walletAvail, afterCoupon) : 0;
  const previewFinal = Math.max(0, afterCoupon - previewWalletUsed);
  const previewCashback =
    (student?.totalOrdersCount || 0) >= 1
      ? Math.max(5, Math.round(menuSubtotal * 0.1))
      : 5;

  const handleConfirmOrder = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await orderApi.placeQuick({
        itemId: item.itemId,
        quantity,
        couponCode,
        useWallet,
        deliveryNote,
      });
      setReceipt(res.data.receipt);
      if (res.data.student) {
        refreshStudent(res.data.student);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin('Bannari Amman Institute of Technology');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-orange-100 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-brand-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <div>
              <h2 className="font-bold text-base">Quick 1-Tap Order (Demo)</h2>
              <p className="text-xs text-orange-100">{item.restaurant}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
            aria-label="Close Order Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {receipt ? (
            <div className="space-y-4 text-center py-2">
              <div className="h-14 w-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Order Confirmed • {receipt.orderId}
                </span>
                <h3 className="text-xl font-extrabold text-charcoal mt-1">
                  {receipt.quantity}× {receipt.itemName}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {receipt.restaurant} • {receipt.deliveryEstimateText}
                </p>
              </div>

              <div className="rounded-xl bg-orange-50/70 border border-orange-100 p-4 text-xs space-y-1.5 text-left">
                <div className="flex justify-between">
                  <span>Menu Subtotal</span>
                  <span className="font-semibold">₹{receipt.menuSubtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery + Platform Fee</span>
                  <span>₹{receipt.deliveryCharge + receipt.platformFee}</span>
                </div>
                {receipt.couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon ({receipt.appliedCoupon})</span>
                    <span>-₹{receipt.couponDiscount}</span>
                  </div>
                )}
                {receipt.walletUsed > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Campus Wallet Redeemed</span>
                    <span>-₹{receipt.walletUsed}</span>
                  </div>
                )}
                <div className="border-t border-orange-200 pt-2 flex justify-between font-extrabold text-sm text-charcoal">
                  <span>Final Paid (Demo)</span>
                  <span className="text-brand-600">₹{receipt.finalPayable}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5" /> Saved to Wallet
                  </p>
                  <p className="text-lg font-extrabold text-emerald-800">+₹{receipt.earnedCashback}</p>
                </div>
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                  <p className="text-[11px] font-semibold text-purple-700 flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" /> Student Rewards
                  </p>
                  <p className="text-lg font-extrabold text-purple-800">+{receipt.earnedPoints} pts</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-charcoal text-white font-bold text-sm hover:bg-black/80"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Item Row & Quantity */}
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FFFBF7] border border-orange-100">
                <div>
                  <h3 className="font-bold text-sm text-charcoal">{item.name}</h3>
                  <p className="text-xs text-gray-500">
                    Menu Price: ₹{item.menuPrice} • {item.deliveryEstimateText}
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-white border border-orange-200 rounded-xl px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-1 text-gray-600 hover:text-brand-600"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="p-1 text-gray-600 hover:text-brand-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {!student ? (
                <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 space-y-3 text-center">
                  <p className="text-xs text-gray-700">
                    Sign in to apply <strong>First-Order Offers</strong>, save cashback in your{' '}
                    <strong>Campus Wallet</strong>, and earn <strong>Reward Points</strong>!
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={handleDemoSignIn}
                      disabled={submitting}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-brand-500 text-white font-bold text-xs hover:bg-brand-600 inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Quick Demo Login &amp; Continue
                    </button>
                    <Link
                      to="/login"
                      onClick={onClose}
                      className="py-2.5 px-4 rounded-xl bg-white border border-orange-200 text-charcoal font-bold text-xs hover:bg-orange-100"
                    >
                      Sign In
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {/* Coupons */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-brand-500" /> Apply Campus Coupon (Demo)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        {
                          code: 'FIRSTBIT30',
                          label: '₹30 Off 1st Order',
                          disabled: student.firstOrderUsed || menuSubtotal < 100,
                        },
                        {
                          code: 'CANTEEN10',
                          label: '₹10 Off Canteen',
                          disabled: !item.isCanteen || menuSubtotal < 60,
                        },
                        {
                          code: 'REPEAT10',
                          label: '10% Wallet Saver',
                          disabled: false,
                        },
                      ].map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          disabled={c.disabled}
                          onClick={() => setCouponCode(couponCode === c.code ? '' : c.code)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            couponCode === c.code && !c.disabled
                              ? 'border-brand-500 bg-brand-50'
                              : 'border-gray-200 bg-white hover:border-brand-300'
                          } disabled:opacity-45 disabled:cursor-not-allowed`}
                        >
                          <span className="block text-[11px] font-extrabold text-brand-600">
                            {c.code}
                          </span>
                          <span className="block text-[10px] text-gray-600">{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Campus Wallet Toggle */}
                  {walletAvail > 0 && (
                    <label className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
                      <div className="flex items-center gap-2 text-xs">
                        <Wallet className="h-4 w-4 text-emerald-600" />
                        <span>
                          Use Campus Wallet Balance (<strong>₹{walletAvail}</strong> available)
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={useWallet}
                        onChange={(e) => setUseWallet(e.target.checked)}
                        className="h-4 w-4 accent-brand-500"
                      />
                    </label>
                  )}

                  {/* Hostel / Campus Drop-Point Chips */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold text-gray-600">
                      Quick BIT Campus Drop Point (Optional):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Main Hostel Gate',
                        'Hostel Courtyard',
                        'Academic Block Porch',
                        'Library Steps',
                        'Canteen Desk Pickup',
                      ].map((spot) => (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => setDeliveryNote(spot)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                            deliveryNote === spot
                              ? 'bg-brand-500 text-white border-brand-500'
                              : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
                          }`}
                        >
                          {spot}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                      placeholder="Or type custom drop note (e.g. Room 204)"
                      className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-brand-500"
                    />
                  </div>

                  {/* Price Breakdown */}
                  <div className="rounded-xl bg-orange-50/70 border border-orange-100 p-3.5 space-y-1 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Menu Subtotal ({quantity}×)</span>
                      <span>₹{menuSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery + Platform Fee</span>
                      <span>₹{deliveryCharge + platformFee}</span>
                    </div>
                    {previewDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Coupon Discount ({couponCode})</span>
                        <span>-₹{previewDiscount}</span>
                      </div>
                    )}
                    {previewWalletUsed > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Wallet Applied</span>
                        <span>-₹{previewWalletUsed}</span>
                      </div>
                    )}
                    <div className="border-t border-orange-200 pt-1.5 flex justify-between font-extrabold text-sm text-charcoal">
                      <span>Total Payable</span>
                      <span className="text-brand-600">₹{previewFinal}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center justify-between">
                    <span>You&apos;ll earn on this order:</span>
                    <strong>+₹{previewCashback} Wallet Cashback &amp; +15 Reward Pts</strong>
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 disabled:opacity-60 transition-colors shadow-sm"
                  >
                    {submitting ? 'Placing Demo Order...' : `Confirm Order • ₹${previewFinal}`}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
