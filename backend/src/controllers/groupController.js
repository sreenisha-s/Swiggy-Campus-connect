import { GroupOrder } from '../models/GroupOrder.js';
import { LunchSlot } from '../models/LunchSlot.js';
import { foodService } from '../services/foodService.js';
import { ALL_CAMPUS_RESTAURANTS } from '../services/campusCatalog.js';
import { generateGroupCode } from '../utils/generateCode.js';
import { recalculateGroupTotals } from '../utils/priceCalculator.js';
import { emitGroupUpdate } from '../services/socketService.js';

export const createGroup = async (req, res, next) => {
  try {
    const {
      name,
      restaurantId,
      lunchSlot = '12:30 PM - 1:00 PM',
      hostelLocation,
      maxMembers = 5,
    } = req.body;

    if (!name || !restaurantId) {
      return res.status(400).json({
        success: false,
        message: 'Group name and restaurant selection are required.',
      });
    }

    const parsedMax = Math.min(5, Math.max(3, Number(maxMembers) || 5));
    const { restaurants } = foodService.getRestaurants(req.student?.college || '');
    const selectedRestaurant =
      restaurants.find((r) => r.restaurantId === restaurantId) ||
      ALL_CAMPUS_RESTAURANTS.find((r) => r.restaurantId === restaurantId);

    if (!selectedRestaurant) {
      return res.status(404).json({
        success: false,
        message: 'Selected restaurant not found.',
      });
    }

    let groupCode = generateGroupCode(6);
    while (await GroupOrder.findOne({ groupCode })) {
      groupCode = generateGroupCode(6);
    }

    const group = new GroupOrder({
      groupCode,
      name: name.trim(),
      creator: req.student._id,
      restaurantId: selectedRestaurant.restaurantId,
      restaurantName: selectedRestaurant.name,
      lunchSlot,
      hostelLocation: hostelLocation || req.student.hostel || 'Main Hostel Gate',
      maxMembers: parsedMax,
      deliveryCharge: selectedRestaurant.deliveryCharge,
      platformFee: selectedRestaurant.platformFee,
      discountAmount: 0,
      discountNote:
        'Demo mode: delivery & platform fees are split transparently across participating members. No Swiggy promotional discount claimed.',
      deliveryEstimateText: selectedRestaurant.deliveryEstimateText,
      dataSource: 'demo-adapter',
      members: [
        {
          student: req.student._id,
          name: req.student.name,
          hostel: req.student.hostel,
          isHost: true,
          items: [],
          subtotal: 0,
          deliveryShare: 0,
          totalPayable: 0,
        },
      ],
    });

    recalculateGroupTotals(group);
    await group.save();

    // Automatically register a corresponding LunchSync slot if it matches standard slots
    const validSlots = [
      '12:00 PM - 12:30 PM',
      '12:30 PM - 1:00 PM',
      '1:00 PM - 1:30 PM',
      '1:30 PM - 2:00 PM',
    ];
    if (validSlots.includes(lunchSlot)) {
      await LunchSlot.create({
        slotLabel: lunchSlot,
        date: new Date().toISOString().slice(0, 10),
        hostelZone: group.hostelLocation,
        groupOrder: group._id,
        coordinator: req.student._id,
        notes: `GroupSaver order: ${group.name} (${group.restaurantName})`,
      });
    }

    emitGroupUpdate(group.groupCode, group);

    res.status(201).json({
      success: true,
      group,
    });
  } catch (error) {
    next(error);
  }
};

export const listGroups = async (req, res, next) => {
  try {
    const { status = '', lunchSlot = '', mine = 'false' } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (lunchSlot) filter.lunchSlot = lunchSlot;
    if (mine === 'true') filter['members.student'] = req.student._id;

    const groups = await GroupOrder.find(filter).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, groups });
  } catch (error) {
    next(error);
  }
};

export const getGroupByCode = async (req, res, next) => {
  try {
    const group = await GroupOrder.findOne({
      groupCode: req.params.code.toUpperCase(),
    });
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group order not found. Please check the group code.',
      });
    }
    res.json({ success: true, group });
  } catch (error) {
    next(error);
  }
};

export const joinGroup = async (req, res, next) => {
  try {
    const group = await GroupOrder.findOne({
      groupCode: req.params.code.toUpperCase(),
    });

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group order not found.' });
    }

    if (group.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: `This group is currently ${group.status} and cannot accept new members.`,
      });
    }

    const alreadyMember = group.members.some(
      (m) => String(m.student) === String(req.student._id)
    );

    if (alreadyMember) {
      return res.json({
        success: true,
        message: 'You are already in this group.',
        group,
      });
    }

    if (group.members.length >= group.maxMembers) {
      return res.status(400).json({
        success: false,
        message: `Group is full (max ${group.maxMembers} students in prototype).`,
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

    res.json({
      success: true,
      message: `Joined group ${group.groupCode}!`,
      group,
    });
  } catch (error) {
    next(error);
  }
};

export const addItemToGroup = async (req, res, next) => {
  try {
    const { itemId, quantity = 1 } = req.body;
    const group = await GroupOrder.findOne({
      groupCode: req.params.code.toUpperCase(),
    });

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group order not found.' });
    }

    if (group.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: `Group is ${group.status}. Items can only be added while the group is open.`,
      });
    }

    const member = group.members.find(
      (m) => String(m.student) === String(req.student._id)
    );
    if (!member) {
      return res.status(403).json({
        success: false,
        message: 'Please join the group first before adding items.',
      });
    }

    const catalogItem = foodService.getItemById(itemId);
    if (!catalogItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }

    if (!catalogItem.available) {
      return res.status(400).json({
        success: false,
        message: 'This demo item is currently marked unavailable.',
      });
    }

    if (catalogItem.restaurantId !== group.restaurantId) {
      return res.status(400).json({
        success: false,
        message: `This group is ordering from ${group.restaurantName}. Please select items from that restaurant.`,
      });
    }

    const qty = Math.min(10, Math.max(1, Number(quantity) || 1));
    const existingItem = member.items.find((i) => i.itemId === catalogItem.itemId);

    if (existingItem) {
      existingItem.quantity = Math.min(10, existingItem.quantity + qty);
    } else {
      member.items.push({
        itemId: catalogItem.itemId,
        name: catalogItem.name,
        restaurant: catalogItem.restaurant,
        isVeg: catalogItem.isVeg,
        menuPrice: catalogItem.menuPrice,
        quantity: qty,
        image: catalogItem.image,
      });
    }

    recalculateGroupTotals(group);
    await group.save();
    emitGroupUpdate(group.groupCode, group);

    res.json({
      success: true,
      message: `${catalogItem.name} added to your GroupSaver cart.`,
      group,
    });
  } catch (error) {
    next(error);
  }
};

export const removeItemFromGroup = async (req, res, next) => {
  try {
    const { code, itemSubId } = req.params;
    const group = await GroupOrder.findOne({ groupCode: code.toUpperCase() });

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group order not found.' });
    }

    if (group.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove items after group is locked or confirmed.',
      });
    }

    const member = group.members.find(
      (m) => String(m.student) === String(req.student._id)
    );
    if (!member) {
      return res.status(403).json({ success: false, message: 'Not a member of this group.' });
    }

    member.items = member.items.filter((i) => String(i._id) !== String(itemSubId));
    recalculateGroupTotals(group);
    await group.save();
    emitGroupUpdate(group.groupCode, group);

    res.json({ success: true, group });
  } catch (error) {
    next(error);
  }
};

export const updateGroupStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['open', 'locked', 'confirmed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid group status.' });
    }

    const group = await GroupOrder.findOne({
      groupCode: req.params.code.toUpperCase(),
    });
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group order not found.' });
    }

    if (String(group.creator) !== String(req.student._id)) {
      return res.status(403).json({
        success: false,
        message: 'Only the group creator can change the group order status.',
      });
    }

    if (status === 'confirmed' && group.itemsSubtotal <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Add at least one food item before confirming the group order summary.',
      });
    }

    group.status = status;
    await group.save();
    emitGroupUpdate(group.groupCode, group);

    res.json({
      success: true,
      message: `Group order status updated to ${status}.`,
      group,
    });
  } catch (error) {
    next(error);
  }
};

export const updateGroupSplitMode = async (req, res, next) => {
  try {
    const { splitMode } = req.body;
    if (!['item', 'equal'].includes(splitMode)) {
      return res.status(400).json({
        success: false,
        message: 'Split mode must be either "item" or "equal".',
      });
    }

    const group = await GroupOrder.findOne({
      groupCode: req.params.code.toUpperCase(),
    });
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group order not found.' });
    }

    group.splitMode = splitMode;
    recalculateGroupTotals(group);
    await group.save();
    emitGroupUpdate(group.groupCode, group);

    res.json({
      success: true,
      message:
        splitMode === 'equal'
          ? 'Switched to Equal Split across all group members.'
          : 'Switched to Split by Item (+ equal fee share).',
      group,
    });
  } catch (error) {
    next(error);
  }
};
