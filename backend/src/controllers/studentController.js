import { Student } from '../models/Student.js';
import { GroupOrder } from '../models/GroupOrder.js';
import { LunchSlot } from '../models/LunchSlot.js';

export const getProfile = async (req, res) => {
  res.json({ success: true, student: req.student });
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'college',
      'hostel',
      'roomNumber',
      'phone',
      'dietaryPreference',
      'defaultBudget',
      'preferredLunchSlot',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updated = await Student.findByIdAndUpdate(req.student._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({
      success: true,
      message: 'Profile and food preferences updated.',
      student: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardSummary = async (req, res, next) => {
  try {
    const myGroups = await GroupOrder.find({
      'members.student': req.student._id,
    })
      .sort({ updatedAt: -1 })
      .limit(5);

    const openGroups = await GroupOrder.find({ status: 'open' })
      .sort({ createdAt: -1 })
      .limit(5);

    const today = new Date().toISOString().slice(0, 10);
    const todaySlots = await LunchSlot.find({ date: today })
      .populate('groupOrder', 'groupCode name restaurantName lunchSlot status members maxMembers')
      .limit(5);

    res.json({
      success: true,
      summary: {
        myGroupsCount: myGroups.length,
        openGroupsCount: openGroups.length,
        todaySlotsCount: todaySlots.length,
        myGroups,
        openGroups,
        todaySlots,
      },
    });
  } catch (error) {
    next(error);
  }
};
