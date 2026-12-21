import { Student } from '../models/Student.js';
import { GroupOrder } from '../models/GroupOrder.js';
import { LunchSlot } from '../models/LunchSlot.js';
import { recalculateGroupTotals } from './priceCalculator.js';

export const seedDemoData = async () => {
  await GroupOrder.collection.dropIndex('code_1').catch(() => {});

  const existingCount = await Student.countDocuments();
  if (existingCount > 0 && (await GroupOrder.countDocuments()) > 0) return;

  let aarav = await Student.findOne({ email: 'aarav.demo@campus.edu' });
  let priya = await Student.findOne({ email: 'priya.demo@campus.edu' });
  let rohan = await Student.findOne({ email: 'rohan.demo@campus.edu' });

  if (!aarav || !priya || !rohan) {
    const created = await Student.create([
      {
        name: 'Aarav Sharma (Demo)',
        email: 'aarav.demo@campus.edu',
        password: 'DemoPassword123!',
        college: 'National Institute of Technology (Demo)',
        hostel: 'Hostel Block B',
        roomNumber: '312',
        dietaryPreference: 'veg',
        defaultBudget: '100-150',
        preferredLunchSlot: '12:30 PM - 1:00 PM',
        isDemo: true,
      },
      {
        name: 'Priya Nair (Demo)',
        email: 'priya.demo@campus.edu',
        password: 'DemoPassword123!',
        college: 'National Institute of Technology (Demo)',
        hostel: 'Hostel Block A',
        roomNumber: '108',
        dietaryPreference: 'veg',
        defaultBudget: '150-200',
        preferredLunchSlot: '12:30 PM - 1:00 PM',
        isDemo: true,
      },
      {
        name: 'Rohan Verma (Demo)',
        email: 'rohan.demo@campus.edu',
        password: 'DemoPassword123!',
        college: 'National Institute of Technology (Demo)',
        hostel: 'Hostel Block C',
        roomNumber: '205',
        dietaryPreference: 'non-veg',
        defaultBudget: '150-200',
        preferredLunchSlot: '1:00 PM - 1:30 PM',
        isDemo: true,
      },
    ]);
    [aarav, priya, rohan] = created;
  }

  if ((await GroupOrder.countDocuments()) > 0) return;

  const group1 = new GroupOrder({
    groupCode: 'CMP123',
    name: 'Block B Budget Thali Squad (Demo)',
    creator: aarav._id,
    restaurantId: 'demo-rest-1',
    restaurantName: 'Hostel Kitchen & Thali Co.',
    lunchSlot: '12:30 PM - 1:00 PM',
    hostelLocation: 'Hostel Block B Gate',
    maxMembers: 5,
    status: 'open',
    deliveryCharge: 22,
    platformFee: 6,
    discountAmount: 0,
    discountNote:
      'Demo mode: delivery & platform fees split transparently. No unverified Swiggy discount applied.',
    deliveryEstimateText: 'Demo estimate: 20–30 mins (not live Swiggy ETA)',
    dataSource: 'demo-adapter',
    isDemo: true,
    members: [
      {
        student: aarav._id,
        name: aarav.name,
        hostel: aarav.hostel,
        isHost: true,
        items: [
          {
            itemId: 'demo-item-101',
            name: 'Mini Veg Dal-Chawal & Sabzi Bowl',
            restaurant: 'Hostel Kitchen & Thali Co.',
            isVeg: true,
            menuPrice: 99,
            quantity: 1,
          },
        ],
      },
      {
        student: priya._id,
        name: priya.name,
        hostel: priya.hostel,
        isHost: false,
        items: [
          {
            itemId: 'demo-item-105',
            name: 'Rajma Chawal Student Box',
            restaurant: 'Hostel Kitchen & Thali Co.',
            isVeg: true,
            menuPrice: 119,
            quantity: 1,
          },
        ],
      },
    ],
  });
  recalculateGroupTotals(group1);
  await group1.save();

  const group2 = new GroupOrder({
    groupCode: 'LNC456',
    name: 'CS Dept Biryani Group (Demo)',
    creator: rohan._id,
    restaurantId: 'demo-rest-2',
    restaurantName: 'Bowl & Spice Express',
    lunchSlot: '1:00 PM - 1:30 PM',
    hostelLocation: 'Academic Block C Porch',
    maxMembers: 4,
    status: 'open',
    deliveryCharge: 28,
    platformFee: 6,
    discountAmount: 0,
    discountNote:
      'Demo mode: delivery & platform fees split transparently. No unverified Swiggy discount applied.',
    deliveryEstimateText: 'Demo estimate: 25–35 mins (not live Swiggy ETA)',
    dataSource: 'demo-adapter',
    isDemo: true,
    members: [
      {
        student: rohan._id,
        name: rohan.name,
        hostel: rohan.hostel,
        isHost: true,
        items: [
          {
            itemId: 'demo-item-110',
            name: 'Egg Biryani (Regular) with Raita',
            restaurant: 'Bowl & Spice Express',
            isVeg: false,
            menuPrice: 155,
            quantity: 1,
          },
        ],
      },
    ],
  });
  recalculateGroupTotals(group2);
  await group2.save();

  const today = new Date().toISOString().slice(0, 10);
  await LunchSlot.create([
    {
      slotLabel: '12:30 PM - 1:00 PM',
      date: today,
      hostelZone: 'Hostel Block A & B',
      groupOrder: group1._id,
      coordinator: aarav._id,
      notes: 'Ordering homestyle bowls together before afternoon lab.',
      isDemo: true,
    },
    {
      slotLabel: '1:00 PM - 1:30 PM',
      date: today,
      hostelZone: 'Academic Block C',
      groupOrder: group2._id,
      coordinator: rohan._id,
      notes: 'Quick rice bowl & biryani order between lectures.',
      isDemo: true,
    },
  ]);

  console.log('Seeded demo students, GroupSaver orders, and LunchSync slots.');
};
