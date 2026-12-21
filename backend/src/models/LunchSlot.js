import mongoose from 'mongoose';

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

export const LunchSlot = mongoose.model('LunchSlot', lunchSlotSchema);
