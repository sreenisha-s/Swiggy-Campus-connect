/**
 * Clearly labelled Demo Data Adapter for Swiggy Campus Connect.
 * Used whenever Swiggy Food MCP is not enabled or OAuth-authorized.
 * All prices, availability flags, and delivery estimates are demonstration data only.
 */

import {
  findCampusCatalog,
  ALL_CAMPUS_RESTAURANTS,
  ALL_CAMPUS_ITEMS,
} from './campusCatalog.js';

const DEMO_RESTAURANTS = [
  {
    restaurantId: 'demo-rest-1',
    name: 'Hostel Kitchen & Thali Co.',
    cuisine: 'North Indian, Home-Style Meals',
    campusDistance: '0.6 km from Main Gate',
    deliveryCharge: 22,
    platformFee: 6,
    deliveryEstimateText: 'Demo estimate: 20–30 mins',
  },
  {
    restaurantId: 'demo-rest-2',
    name: 'Bowl & Spice Express',
    cuisine: 'Rice Bowls, Biryani, Combos',
    campusDistance: '1.1 km from Main Gate',
    deliveryCharge: 28,
    platformFee: 6,
    deliveryEstimateText: 'Demo estimate: 25–35 mins',
  },
  {
    restaurantId: 'demo-rest-3',
    name: 'Campus Roll & Wrap Hub',
    cuisine: 'Rolls, Wraps, Quick Bites',
    campusDistance: '0.8 km from Main Gate',
    deliveryCharge: 20,
    platformFee: 6,
    deliveryEstimateText: 'Demo estimate: 18–25 mins',
  },
  {
    restaurantId: 'demo-rest-4',
    name: 'South Tiffin Corner',
    cuisine: 'South Indian, Meals',
    campusDistance: '0.9 km from Main Gate',
    deliveryCharge: 24,
    platformFee: 6,
    deliveryEstimateText: 'Demo estimate: 20–30 mins',
  },
  {
    restaurantId: 'demo-rest-5',
    name: 'Deccan Biryani House',
    cuisine: 'Hyderabadi Biryani, Kebabs',
    campusDistance: '1.5 km from Main Gate',
    deliveryCharge: 32,
    platformFee: 6,
    deliveryEstimateText: 'Demo estimate: 30–40 mins',
  },
];

const RAW_DEMO_ITEMS = [
  {
    itemId: 'demo-item-101',
    name: 'Mini Veg Dal-Chawal & Sabzi Bowl',
    description: 'Steamed jeera rice, yellow dal tadka, seasonal aloo gobhi, and pickle.',
    restaurantId: 'demo-rest-1',
    category: 'Lunch Bowl',
    isVeg: true,
    menuPrice: 99,
    available: true,
    tags: ['lunch', 'veg', 'budget', 'thali', 'rice', 'dal', 'comfort'],
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-102',
    name: 'South Indian Mini Meals Combo',
    description: '2 chapatis, curd rice, sambar rice, poriyal, and papad.',
    restaurantId: 'demo-rest-4',
    category: 'Lunch Combo',
    isVeg: true,
    menuPrice: 109,
    available: true,
    tags: ['lunch', 'veg', 'south indian', 'meals', 'budget', 'curd rice'],
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-103',
    name: 'Paneer Bhurji Kathi Roll',
    description: 'Soft paratha stuffed with spiced paneer bhurji, onions, and mint chutney.',
    restaurantId: 'demo-rest-3',
    category: 'Rolls & Wraps',
    isVeg: true,
    menuPrice: 115,
    available: true,
    tags: ['lunch', 'veg', 'roll', 'paneer', 'quick', 'snack'],
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-104',
    name: 'Classic Egg Roll (Double Egg)',
    description: 'Flaky paratha layered with double egg omelette, pickled onions, and chaat masala.',
    restaurantId: 'demo-rest-3',
    category: 'Rolls & Wraps',
    isVeg: false,
    menuPrice: 119,
    available: true,
    tags: ['lunch', 'non-veg', 'egg', 'roll', 'quick', 'budget'],
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-105',
    name: 'Rajma Chawal Student Box',
    description: 'Homestyle Punjabi rajma served over basmati rice with onion salad.',
    restaurantId: 'demo-rest-1',
    category: 'Lunch Bowl',
    isVeg: true,
    menuPrice: 119,
    available: true,
    tags: ['lunch', 'veg', 'rajma', 'rice', 'bowl', 'north indian'],
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-106',
    name: 'Masala Dosa + Mini Idli Combo',
    description: 'Crispy masala dosa with 2 soft idlis, coconut chutney, and hot sambar.',
    restaurantId: 'demo-rest-4',
    category: 'South Indian',
    isVeg: true,
    menuPrice: 120,
    available: true,
    tags: ['lunch', 'veg', 'dosa', 'idli', 'south indian'],
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-107',
    name: 'Chicken Tikka Wrap',
    description: 'Char-grilled chicken tikka strips wrapped with lettuce and garlic mayo.',
    restaurantId: 'demo-rest-3',
    category: 'Rolls & Wraps',
    isVeg: false,
    menuPrice: 149,
    available: true,
    tags: ['lunch', 'non-veg', 'chicken', 'wrap', 'protein'],
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-108',
    name: 'Chole Bhature (2 Pcs) + Lassi Cup',
    description: 'Spiced Amritsari chole with two fluffy bhature and chilled sweet lassi.',
    restaurantId: 'demo-rest-1',
    category: 'North Indian',
    isVeg: true,
    menuPrice: 145,
    available: true,
    tags: ['lunch', 'veg', 'chole', 'north indian', 'combo'],
    image:
      'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-109',
    name: 'Paneer Makhani Rice Bowl',
    description: 'Creamy paneer makhani gravy over fragrant jeera rice with kachumber.',
    restaurantId: 'demo-rest-2',
    category: 'Lunch Bowl',
    isVeg: true,
    menuPrice: 159,
    available: true,
    tags: ['lunch', 'veg', 'paneer', 'rice', 'bowl'],
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-110',
    name: 'Egg Biryani (Regular) with Raita',
    description: 'Aromatic dum biryani with 2 masala eggs, salan, and cucumber raita.',
    restaurantId: 'demo-rest-2',
    category: 'Biryani',
    isVeg: false,
    menuPrice: 155,
    available: true,
    tags: ['lunch', 'non-veg', 'egg', 'biryani', 'rice'],
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-111',
    name: 'Student Deluxe Veg Thali',
    description: 'Paneer curry, dal fry, 3 rotis, jeera rice, raita, salad, and gulab jamun.',
    restaurantId: 'demo-rest-1',
    category: 'Thali',
    isVeg: true,
    menuPrice: 179,
    available: true,
    tags: ['lunch', 'veg', 'thali', 'paneer', 'complete meal'],
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-112',
    name: 'Chicken Curry & 3 Butter Rotis',
    description: 'Home-style chicken curry served with 3 soft butter rotis and onion rings.',
    restaurantId: 'demo-rest-1',
    category: 'North Indian',
    isVeg: false,
    menuPrice: 185,
    available: true,
    tags: ['lunch', 'non-veg', 'chicken', 'roti', 'curry'],
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-113',
    name: 'Hyderabadi Chicken Dum Biryani',
    description: 'Long-grain basmati rice layered with marinated chicken, mint, and fried onions.',
    restaurantId: 'demo-rest-5',
    category: 'Biryani',
    isVeg: false,
    menuPrice: 219,
    available: true,
    tags: ['lunch', 'non-veg', 'chicken', 'biryani', 'hyderabadi'],
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-114',
    name: 'Subz Dum Biryani + Mirchi Ka Salan',
    description: 'Vegetable dum biryani cooked with saffron, paneer cubes, and raita.',
    restaurantId: 'demo-rest-5',
    category: 'Biryani',
    isVeg: true,
    menuPrice: 199,
    available: true,
    tags: ['lunch', 'veg', 'biryani', 'paneer'],
    image:
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-115',
    name: 'Peri-Peri Chicken Rice Bowl',
    description: 'Herb rice topped with peri-peri grilled chicken, corn, and creamy sauce.',
    restaurantId: 'demo-rest-2',
    category: 'Lunch Bowl',
    isVeg: false,
    menuPrice: 215,
    available: true,
    tags: ['lunch', 'non-veg', 'chicken', 'bowl', 'protein'],
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-116',
    name: 'Special Paneer Tikka Thali',
    description: 'Paneer tikka masala, dal makhani, 2 naan, pulao, and dessert.',
    restaurantId: 'demo-rest-2',
    category: 'Thali',
    isVeg: true,
    menuPrice: 249,
    available: false,
    tags: ['lunch', 'veg', 'thali', 'paneer'],
    image:
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-117',
    name: 'Maharaja Veg Feast Thali',
    description: '2 paneer curries, dal makhani, 3 butter naan, jeera pulao, raita, papad & gulab jamun.',
    restaurantId: 'demo-rest-1',
    category: 'Feast Thali',
    isVeg: true,
    menuPrice: 315,
    available: true,
    tags: ['lunch', 'dinner', 'veg', 'thali', 'feast', 'paneer'],
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-118',
    name: 'Hyderabadi Chicken Biryani + Kebab Combo',
    description: 'Full chicken dum biryani, 4 pcs chicken 65, mirchi ka salan, raita & soft drink.',
    restaurantId: 'demo-rest-5',
    category: 'Biryani Combo',
    isVeg: false,
    menuPrice: 365,
    available: true,
    tags: ['lunch', 'dinner', 'non-veg', 'chicken', 'biryani', 'combo'],
    image:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-119',
    name: 'South Indian Hostel Feast Box (For 2)',
    description: '2 masala dosas, 4 idlis, 2 medu vadas, mini curd rice, sambar & 3 chutneys.',
    restaurantId: 'demo-rest-4',
    category: 'Combo Feast',
    isVeg: true,
    menuPrice: 340,
    available: true,
    tags: ['lunch', 'veg', 'dosa', 'idli', 'south indian', 'combo', 'share'],
    image:
      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
  },
  {
    itemId: 'demo-item-120',
    name: 'Loaded Peri-Peri Chicken & Wrap Duo',
    description: '2 chicken tikka wraps, peri-peri fries, and 2 chilled mint coolers.',
    restaurantId: 'demo-rest-3',
    category: 'Group Combo',
    isVeg: false,
    menuPrice: 430,
    available: true,
    tags: ['lunch', 'non-veg', 'chicken', 'wrap', 'combo', 'share'],
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
  },
];

const ALL_RESTAURANTS = [...DEMO_RESTAURANTS, ...ALL_CAMPUS_RESTAURANTS];
const ALL_RAW_ITEMS = [...RAW_DEMO_ITEMS, ...ALL_CAMPUS_ITEMS];
const restaurantMap = new Map(ALL_RESTAURANTS.map((r) => [r.restaurantId, r]));

const COLLEGE_LOCALITIES = {
  nit: { area: 'NIT Campus Road', gate: 'NIT Main Gate' },
  iit: { area: 'IIT Campus Market', gate: 'IIT Main Gate' },
  vit: { area: 'Katpadi Campus Road', gate: 'VIT Main Gate' },
  bits: { area: 'Vidya Vihar Market', gate: 'BITS Pilani Gate' },
  srm: { area: 'Potheri Campus Lane', gate: 'SRM Arch Gate' },
  delhi: { area: 'Kamla Nagar & North Campus', gate: 'DU North Campus' },
  bannari: { area: 'Sathyamangalam Campus Road', gate: 'BIT Sathy Gate' },
  kongu: { area: 'KEC Road, Perundurai', gate: 'KEC Perundurai Gate' },
  psg: { area: 'Peelamedu, Avinashi Road', gate: 'PSG Tech Gate' },
  karpagam: { area: 'Eachanari, L&T Bypass', gate: 'Karpagam Gate' },
  krishna: { area: 'Kovaipudur, Palakkad Road', gate: 'SKCT Gate' },
};

const getCampusLocality = (college = '') => {
  const clean = String(college || '').trim();
  if (!clean) {
    return { collegeLabel: 'Campus Area', gate: 'Main Campus Gate', distances: ['0.6 km', '1.1 km', '0.8 km', '0.9 km', '1.5 km'] };
  }
  const lower = clean.toLowerCase();
  const matchedKey = Object.keys(COLLEGE_LOCALITIES).find((k) => lower.includes(k));
  const gate = matchedKey ? COLLEGE_LOCALITIES[matchedKey].gate : `${clean} Gate`;
  return {
    collegeLabel: clean,
    gate,
    distances: ['0.5 km', '1.0 km', '0.7 km', '0.9 km', '1.4 km'],
  };
};

const enrichItem = (item, college = '') => {
  const rest = restaurantMap.get(item.restaurantId);
  const deliveryCharge = rest?.deliveryCharge ?? 25;
  const platformFee = rest?.platformFee ?? 6;
  const totalPayable = item.menuPrice + deliveryCharge + platformFee;
  const locality = getCampusLocality(college);
  const catalog = findCampusCatalog(college);
  const pool = catalog ? catalog.restaurants : DEMO_RESTAURANTS;
  const restIndex = Math.max(0, pool.findIndex((r) => r.restaurantId === item.restaurantId));
  const dist = locality.distances[restIndex % locality.distances.length];

  return {
    ...item,
    restaurant: rest?.name || 'Campus Demo Kitchen',
    cuisine: rest?.cuisine || 'Indian',
    isCanteen: Boolean(rest?.isCanteen),
    campusDistance: rest?.campusDistance || `${dist} from ${locality.gate}`,
    deliveryCharge,
    platformFee,
    totalPayable,
    deliveryEstimateText: rest?.deliveryEstimateText || 'Demo estimate: 25–35 mins',
    availabilityLabel: item.available ? 'Available (Demo Catalog)' : 'Currently Unavailable (Demo)',
    dataSource: 'demo-adapter',
    isDemoData: true,
  };
};

export const mockSwiggyAdapter = {
  getRestaurants() {
    const catalog = findCampusCatalog('Bannari Amman Institute of Technology');
    const list = catalog ? catalog.restaurants : DEMO_RESTAURANTS;
    return list.map((r) => ({
      ...r,
      nearCollege: 'Bannari Amman Institute of Technology',
      dataSource: 'demo-adapter',
      isDemoData: true,
    }));
  },

  searchMenuItems({
    budgetRange = '',
    maxTotal = null,
    dietary = 'all',
    query = '',
    restaurantId = '',
    includeUnavailable = false,
  } = {}) {
    const college = 'Bannari Amman Institute of Technology';
    const catalog = findCampusCatalog(college);
    // When filtering by a specific restaurantId (e.g. GroupSaver menu), search all items so legacy/seeded groups also load menus
    const baseItems = restaurantId
      ? ALL_RAW_ITEMS
      : catalog
      ? catalog.items
      : RAW_DEMO_ITEMS;
    let items = baseItems.map((i) => enrichItem(i, college));

    if (!includeUnavailable) {
      items = items.filter((i) => i.available);
    }

    if (dietary === 'veg') {
      items = items.filter((i) => i.isVeg === true);
    } else if (dietary === 'non-veg') {
      items = items.filter((i) => i.isVeg === false);
    }

    if (restaurantId) {
      items = items.filter((i) => i.restaurantId === restaurantId);
    }

    // Budget filtering uses totalPayable so students see true out-of-pocket cost
    if (budgetRange === '100-150') {
      items = items.filter((i) => i.totalPayable <= 155);
    } else if (budgetRange === '150-200') {
      items = items.filter((i) => i.totalPayable >= 145 && i.totalPayable <= 205);
    } else if (budgetRange === '200-300') {
      items = items.filter((i) => i.totalPayable >= 195 && i.totalPayable <= 305);
    } else if (budgetRange === '300-500') {
      items = items.filter((i) => i.totalPayable >= 295 && i.totalPayable <= 505);
    }

    if (maxTotal && !Number.isNaN(Number(maxTotal))) {
      const capped = Math.min(500, Number(maxTotal));
      items = items.filter((i) => i.totalPayable <= capped);
    }

    if (query && query.trim()) {
      const tokens = query
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 2 && !['under', 'below', 'with', 'food', 'for', 'and', 'meal'].includes(t));

      if (tokens.length > 0) {
        const matched = items.filter((item) => {
          const haystack = `${item.name} ${item.description} ${item.restaurant} ${item.category} ${item.tags.join(' ')}`.toLowerCase();
          return tokens.some((token) => haystack.includes(token));
        });
        if (matched.length > 0) {
          items = matched;
        }
      }
    }

    // Default sort: lowest totalPayable first
    items.sort((a, b) => a.totalPayable - b.totalPayable);

    return items;
  },

  getItemById(itemId) {
    const found = ALL_RAW_ITEMS.find((i) => i.itemId === itemId);
    return found ? enrichItem(found) : null;
  },
};
