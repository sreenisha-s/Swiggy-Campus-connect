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
    name: 'Hostel B Mess & Tiffin Squad (Demo)',
    creator: aarav._id,
    restaurantId: 'bit-rest-2',
    restaurantName: 'Sree Annapoorneshwari Mess',
    lunchSlot: '12:30 PM - 1:00 PM',
    hostelLocation: 'Main Hostel Gate',
    maxMembers: 5,
    status: 'open',
    splitMode: 'item',
    deliveryCharge: 15,
    platformFee: 6,
    discountAmount: 0,
    discountNote:
      'Demo mode: delivery & platform fees split transparently. No unverified Swiggy discount applied.',
    deliveryEstimateText: 'Demo estimate: 15–25 mins (not live Swiggy ETA)',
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
            itemId: 'bit-item-201',
            name: 'Homely Unlimited Veg Meals (Demo)',
            restaurant: 'Sree Annapoorneshwari Mess',
            isVeg: true,
            menuPrice: 95,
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
            itemId: 'bit-item-202',
            name: 'Annapoorneshwari Mini Tiffin Box',
            restaurant: 'Sree Annapoorneshwari Mess',
            isVeg: true,
            menuPrice: 85,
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
    name: 'BIT Chettinadu Biryani Group (Demo)',
    creator: rohan._id,
    restaurantId: 'bit-rest-3',
    restaurantName: 'CHETTINADU RESTAURANT & CHETTINADU HALL',
    lunchSlot: '1:00 PM - 1:30 PM',
    hostelLocation: 'Academic Block Porch',
    maxMembers: 4,
    status: 'open',
    splitMode: 'item',
    deliveryCharge: 25,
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
            itemId: 'bit-item-209',
            name: 'Chettinad Chicken Biryani & Pepper Fry',
            restaurant: 'CHETTINADU RESTAURANT & CHETTINADU HALL',
            isVeg: false,
            menuPrice: 245,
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
