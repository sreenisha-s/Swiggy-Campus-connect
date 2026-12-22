import mongoose from 'mongoose';
import { isMemoryMode, MemoryGroupOrder } from '../config/memoryStore.js';

const groupItemSchema = new mongoose.Schema(
  {
    itemId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    restaurant: { type: String, required: true, trim: true },
    isVeg: { type: Boolean, default: true },
    menuPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 10, default: 1 },
    image: { type: String, default: '' },
  },
  { _id: true }
);

const groupMemberSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    name: { type: String, required: true, trim: true },
    hostel: { type: String, default: 'Hostel Block A' },
    isHost: { type: Boolean, default: false },
    items: [groupItemSchema],
    subtotal: { type: Number, default: 0 },
    deliveryShare: { type: Number, default: 0 },
    totalPayable: { type: Number, default: 0 },
  },
  { _id: true }
);

const groupOrderSchema = new mongoose.Schema(
  {
    groupCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      maxlength: 100,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    restaurantId: {
      type: String,
      required: true,
      trim: true,
    },
    restaurantName: {
      type: String,
      required: true,
      trim: true,
    },
    lunchSlot: {
      type: String,
      required: true,
      default: '12:30 PM - 1:00 PM',
    },
    hostelLocation: {
      type: String,
      default: 'Main Hostel Gate',
    },
    maxMembers: {
      type: Number,
      default: 5,
      min: 3,
      max: 5,
    },
    status: {
      type: String,
      enum: ['open', 'locked', 'confirmed', 'cancelled'],
      default: 'open',
    },
    splitMode: {
      type: String,
      enum: ['item', 'equal'],
      default: 'item',
    },
    members: [groupMemberSchema],
    itemsSubtotal: { type: Number, default: 0 },
    deliveryCharge: { type: Number, default: 30 },
    platformFee: { type: Number, default: 6 },
    discountAmount: { type: Number, default: 0 },
    discountNote: {
      type: String,
      default: 'Demo mode: no Swiggy promotional discount applied unless verified.',
    },
    combinedTotal: { type: Number, default: 0 },
    dataSource: {
      type: String,
      enum: ['demo-adapter', 'swiggy-mcp'],
      default: 'demo-adapter',
    },
    deliveryEstimateText: {
      type: String,
      default: 'Demo estimate: 25–35 mins (not live Swiggy ETA)',
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const MongooseGroupOrder = mongoose.model('GroupOrder', groupOrderSchema);

export const GroupOrder = new Proxy(MongooseGroupOrder, {
  construct(target, args) {
    return isMemoryMode() ? new MemoryGroupOrder(...args) : new target(...args);
  },
  get(target, prop) {
    const active = isMemoryMode() ? MemoryGroupOrder : target;
    const val = active[prop];
    return typeof val === 'function' ? val.bind(active) : val;
  },
});
