import { Router } from 'express';
import {
  listLunchSlots,
  createLunchSlot,
  joinLunchSlotGroup,
} from '../controllers/lunchController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', listLunchSlots);

router.use(protect);
router.post('/', createLunchSlot);
router.post('/:slotId/join', joinLunchSlotGroup);

export default router;
