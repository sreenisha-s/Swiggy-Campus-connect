import { LunchSlot } from '../models/LunchSlot.js';
import { GroupOrder } from '../models/GroupOrder.js';
import { recalculateGroupTotals } from '../utils/priceCalculator.js';
import { emitGroupUpdate } from '../services/socketService.js';

export const listLunchSlots = async (req, res, next) => {
  try {
    const { slotLabel = '', date = '' } = req.query;
    const filter = {};
    if (slotLabel) filter.slotLabel = slotLabel;
    if (date) filter.date = date;

    const slots = await LunchSlot.find(filter)
      .populate('groupOrder')
      .populate('coordinator', 'name hostel')
      .sort({ createdAt: -1 })
      .limit(30);

    res.json({ success: true, slots });
  } catch (error) {
    next(error);
  }
};

export const createLunchSlot = async (req, res, next) => {
  try {
    const { slotLabel, hostelZone, groupCode, notes } = req.body;

    const group = await GroupOrder.findOne({ groupCode: String(groupCode).toUpperCase() });
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Linked GroupSaver order not found.',
      });
    }

    group.lunchSlot = slotLabel;
    await group.save();

    const slot = await LunchSlot.create({
      slotLabel,
      date: new Date().toISOString().slice(0, 10),
      hostelZone: hostelZone || group.hostelLocation || req.student.hostel,
      groupOrder: group._id,
      coordinator: req.student._id,
      notes: notes || '',
    });

    const populated = await LunchSlot.findById(slot._id)
      .populate('groupOrder')
      .populate('coordinator', 'name hostel');

    emitGroupUpdate(group.groupCode, group);

    res.status(201).json({ success: true, slot: populated });
  } catch (error) {
    next(error);
  }
};

export const joinLunchSlotGroup = async (req, res, next) => {
  try {
    const slot = await LunchSlot.findById(req.params.slotId).populate('groupOrder');
    if (!slot || !slot.groupOrder) {
      return res.status(404).json({ success: false, message: 'LunchSync slot not found.' });
    }

    const group = await GroupOrder.findById(slot.groupOrder._id);
    if (group.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: `Group ${group.groupCode} is ${group.status} and cannot accept new members.`,
      });
    }

    const already = group.members.some((m) => String(m.student) === String(req.student._id));
    if (!already) {
      if (group.members.length >= group.maxMembers) {
        return res.status(400).json({
          success: false,
          message: `This lunch group is full (${group.maxMembers} students max).`,
        });
      }
      group.members.push({
        student: req.student._id,
        name: req.student.name,
        hostel: req.student.hostel,
        isHost: false,
        items: [],
        subtotal: 0,
        deliveryShare: 0,
        totalPayable: 0,
      });
      recalculateGroupTotals(group);
      await group.save();
      emitGroupUpdate(group.groupCode, group);
    }

    res.json({
      success: true,
      message: `Joined ${group.name} for ${slot.slotLabel}!`,
      groupCode: group.groupCode,
      group,
    });
  } catch (error) {
    next(error);
  }
};
