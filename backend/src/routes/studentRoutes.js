import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getDashboardSummary,
} from '../controllers/studentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/dashboard', getDashboardSummary);

export default router;
