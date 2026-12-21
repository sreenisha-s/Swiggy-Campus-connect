import { Router } from 'express';
import { getOffers, placeQuickOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/offers', getOffers);
router.post('/quick', placeQuickOrder);

export default router;
