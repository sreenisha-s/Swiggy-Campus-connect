import { Student } from '../models/Student.js';
import { foodService } from '../services/foodService.js';

const DEMO_OFFERS = [
  {
    code: 'FIRSTBIT30',
    title: 'First Order Offer — ₹30 Off (Demo)',
    description: 'Save ₹30 on your very first campus order of ₹100 or more.',
    minOrder: 100,
    discountAmount: 30,
    type: 'first-order',
  },
  {
    code: 'REPEAT10',
    title: 'Repeat Order Wallet Saver — 10% Cashback (Demo)',
    description: 'Every repeat order automatically saves 10% into your Campus Wallet.',
    minOrder: 50,
    cashbackPercent: 10,
    type: 'repeat-wallet',
  },
  {
    code: 'CANTEEN10',
    title: 'Campus Canteen Perk — ₹10 Off (Demo)',
    description: 'Instant ₹10 off on BIT Main Campus Canteen & Hostel Cafeteria orders ≥ ₹60.',
    minOrder: 60,
    discountAmount: 10,
    type: 'canteen',
  },
];

const getRewardTier = (points = 0) => {
  if (points >= 150) return { name: 'Campus Legend', nextAt: null };
  if (points >= 60) return { name: 'Hostel Regular', nextAt: 150 };
  return { name: 'Freshers Bite', nextAt: 60 };
};

export const getOffers = async (req, res) => {
  const student = req.student;
  const points = student?.rewardPoints ?? 0;
  res.json({
    success: true,
    offers: DEMO_OFFERS,
    wallet: {
      walletBalance: student?.walletBalance ?? 0,
      rewardPoints: points,
      tier: getRewardTier(points),
      totalOrdersCount: student?.totalOrdersCount ?? 0,
      firstOrderUsed: Boolean(student?.firstOrderUsed),
      walletHistory: (student?.walletHistory || []).slice(-10).reverse(),
    },
    disclaimer:
      'Demo campus coupons, wallet cashback, and reward points are prototype perks and do not represent live Swiggy promotional discounts.',
  });
};

export const placeQuickOrder = async (req, res, next) => {
  try {
    const { itemId, quantity = 1, couponCode = '', useWallet = false, deliveryNote = '' } =
      req.body;

    const item = foodService.getItemById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }
    if (!item.available) {
      return res.status(400).json({
        success: false,
        message: 'This demo item is currently unavailable.',
      });
    }

    const qty = Math.min(10, Math.max(1, Number(quantity) || 1));
    const menuSubtotal = item.menuPrice * qty;
    const deliveryCharge = item.deliveryCharge ?? 0;
    const platformFee = item.platformFee ?? 2;
    const grossTotal = menuSubtotal + deliveryCharge + platformFee;

    const student = await Student.findById(req.student._id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student account not found.' });
    }

    let couponDiscount = 0;
    let appliedCoupon = '';
    const normalizedCode = String(couponCode || '').trim().toUpperCase();

    if (normalizedCode === 'FIRSTBIT30') {
      if (student.firstOrderUsed) {
        return res.status(400).json({
          success: false,
          message: 'FIRSTBIT30 is only valid on your first campus order.',
        });
      }
      if (menuSubtotal < 100) {
        return res.status(400).json({
          success: false,
          message: 'FIRSTBIT30 requires a menu subtotal of at least ₹100.',
        });
      }
      couponDiscount = 30;
      appliedCoupon = 'FIRSTBIT30';
    } else if (normalizedCode === 'CANTEEN10') {
      if (!item.isCanteen) {
        return res.status(400).json({
          success: false,
          message: 'CANTEEN10 applies only to BIT Canteen & Cafeteria items.',
        });
      }
      if (menuSubtotal < 60) {
        return res.status(400).json({
          success: false,
          message: 'CANTEEN10 requires a menu subtotal of at least ₹60.',
        });
      }
      couponDiscount = 10;
      appliedCoupon = 'CANTEEN10';
    } else if (normalizedCode === 'REPEAT10') {
      appliedCoupon = 'REPEAT10';
    }

    const afterCoupon = Math.max(0, grossTotal - couponDiscount);

    // Optional Campus Wallet redemption
    let walletUsed = 0;
    const currentWallet = Number(student.walletBalance || 0);
    if (useWallet && currentWallet > 0) {
      walletUsed = Math.min(currentWallet, afterCoupon);
    }

    const finalPayable = Math.max(0, afterCoupon - walletUsed);

    // Repeat order cashback saved into Campus Wallet (10% on repeat orders, ₹5 welcome cashback on first)
    const isRepeat = Number(student.totalOrdersCount || 0) >= 1;
    const earnedCashback = isRepeat
      ? Math.max(5, Math.round(menuSubtotal * 0.1))
      : 5;
    const earnedPoints = 15;

    const history = Array.isArray(student.walletHistory) ? [...student.walletHistory] : [];
    if (walletUsed > 0) {
      history.push({
        title: `Redeemed on ${item.name}`,
        amount: walletUsed,
        type: 'debit',
        createdAt: new Date().toISOString(),
      });
    }
    history.push({
      title: isRepeat
        ? `Repeat Order Cashback (${item.restaurant})`
        : `First Order Bonus Cashback (${item.restaurant})`,
      amount: earnedCashback,
      type: 'credit',
      createdAt: new Date().toISOString(),
    });

    const newWalletBalance = Math.max(0, currentWallet - walletUsed + earnedCashback);
    const newRewardPoints = Number(student.rewardPoints || 0) + earnedPoints;
    const newTotalOrders = Number(student.totalOrdersCount || 0) + 1;
    const newFirstOrderUsed = Boolean(student.firstOrderUsed) || appliedCoupon === 'FIRSTBIT30' || newTotalOrders >= 1;

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      {
        walletBalance: newWalletBalance,
        rewardPoints: newRewardPoints,
        totalOrdersCount: newTotalOrders,
        firstOrderUsed: newFirstOrderUsed,
        walletHistory: history,
      },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: `Demo order placed at ${item.restaurant}! Earned ₹${earnedCashback} in Campus Wallet & +${earnedPoints} Reward Points.`,
      receipt: {
        orderId: `SCC-${Date.now().toString().slice(-6)}`,
        itemName: item.name,
        restaurant: item.restaurant,
        quantity: qty,
        menuSubtotal,
        deliveryCharge,
        platformFee,
        appliedCoupon: appliedCoupon || null,
        couponDiscount,
        walletUsed,
        finalPayable,
        earnedCashback,
        earnedPoints,
        deliveryNote,
        deliveryEstimateText: item.deliveryEstimateText,
        isDemoOrder: true,
      },
      student: updatedStudent,
    });
  } catch (error) {
    next(error);
  }
};
