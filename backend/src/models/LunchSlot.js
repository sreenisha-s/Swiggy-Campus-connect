import mongoose from 'mongoose';
import { isMemoryMode, memoryLunchSlotModel } from '../config/memoryStore.js';

const lunchSlotSchema = new mongoose.Schema(
  {
    slotLabel: {
      type: String,
      required: [true, 'Lunch time slot is required'],
      enum: [
        '12:00 PM - 12:30 PM',
        '12:30 PM - 1:00 PM',
        '1:00 PM - 1:30 PM',
        '1:30 PM - 2:00 PM',
      ],
    },
    date: {
      type: String,
      required: true,
    },
    hostelZone: {
      type: String,
      default: 'Hostel Block A & B',
      trim: true,
    },
    groupOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupOrder',
      required: true,
    },
    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const MongooseLunchSlot = mongoose.model('LunchSlot', lunchSlotSchema);

export const LunchSlot = new Proxy(MongooseLunchSlot, {
  get(target, prop) {
    const active = isMemoryMode() ? memoryLunchSlotModel : target;
    const val = active[prop];
    return typeof val === 'function' ? val.bind(active) : val;
  },
});
