import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { isMemoryMode, memoryStudentModel } from '../config/memoryStore.js';

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    college: {
      type: String,
      trim: true,
      default: 'Campus Engineering Institute',
    },
    hostel: {
      type: String,
      trim: true,
      default: 'Hostel Block A',
    },
    roomNumber: {
      type: String,
      trim: true,
      default: '204',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    dietaryPreference: {
      type: String,
      enum: ['veg', 'non-veg', 'all'],
      default: 'all',
    },
    defaultBudget: {
      type: String,
      enum: ['100-150', '150-200', '200-300', '300-500'],
      default: '100-150',
    },
    preferredLunchSlot: {
      type: String,
      default: '12:30 PM - 1:00 PM',
    },
    walletBalance: {
      type: Number,
      default: 0,
    },
    rewardPoints: {
      type: Number,
      default: 0,
    },
    totalOrdersCount: {
      type: Number,
      default: 0,
    },
    firstOrderUsed: {
      type: Boolean,
      default: false,
    },
    walletHistory: [
      {
        title: { type: String, required: true },
        amount: { type: Number, required: true },
        type: { type: String, enum: ['credit', 'debit'], required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

studentSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

studentSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const MongooseStudent = mongoose.model('Student', studentSchema);

export const Student = new Proxy(MongooseStudent, {
  get(target, prop) {
    const active = isMemoryMode() ? memoryStudentModel : target;
    const val = active[prop];
    return typeof val === 'function' ? val.bind(active) : val;
  },
});
