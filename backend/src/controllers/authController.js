import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { env } from '../config/env.js';
import { Student } from '../models/Student.js';

const signToken = (id) =>
  jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const sanitizeStudent = (student) => ({
  _id: student._id,
  name: student.name,
  email: student.email,
  college: student.college,
  hostel: student.hostel,
  roomNumber: student.roomNumber,
  phone: student.phone,
  dietaryPreference: student.dietaryPreference,
  defaultBudget: student.defaultBudget,
  preferredLunchSlot: student.preferredLunchSlot,
  walletBalance: student.walletBalance ?? 0,
  rewardPoints: student.rewardPoints ?? 0,
  totalOrdersCount: student.totalOrdersCount ?? 0,
  firstOrderUsed: Boolean(student.firstOrderUsed),
  walletHistory: student.walletHistory || [],
  isDemo: student.isDemo,
});

export const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { name, email, password, college, hostel, roomNumber, dietaryPreference, defaultBudget } =
      req.body;

    const existing = await Student.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const student = await Student.create({
      name,
      email,
      password,
      college,
      hostel,
      roomNumber,
      dietaryPreference,
      defaultBudget,
    });

    const token = signToken(student._id);
    res.status(201).json({
      success: true,
      token,
      student: sanitizeStudent(student),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { email, password, college } = req.body;
    const student = await Student.findOne({ email: email.toLowerCase() }).select('+password');

    if (!student || !(await student.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (college && String(college).trim()) {
      student.college = String(college).trim();
      await student.save();
    }

    const token = signToken(student._id);
    res.json({
      success: true,
      token,
      student: sanitizeStudent(student),
    });
  } catch (error) {
    next(error);
  }
};

export const demoLogin = async (req, res, next) => {
  try {
    const { college } = req.body || {};
    let demoStudent = await Student.findOne({ email: 'aarav.demo@campus.edu' });
    if (!demoStudent) {
      demoStudent = await Student.create({
        name: 'Aarav Sharma (Demo)',
        email: 'aarav.demo@campus.edu',
        password: 'DemoPassword123!',
        college: college?.trim() || 'Bannari Amman Institute of Technology',
        hostel: 'Hostel Block B',
        roomNumber: '312',
        dietaryPreference: 'veg',
        defaultBudget: '100-150',
        preferredLunchSlot: '12:30 PM - 1:00 PM',
        isDemo: true,
      });
    } else if (college && String(college).trim()) {
      demoStudent.college = String(college).trim();
      await demoStudent.save();
    }

    const token = signToken(demoStudent._id);
    res.json({
      success: true,
      token,
      student: sanitizeStudent(demoStudent),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    student: sanitizeStudent(req.student),
  });
};
