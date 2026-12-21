import { Router } from 'express';
import {
  discoverMeals,
  getRestaurants,
  getMealById,
} from '../controllers/foodController.js';

const router = Router();

router.get('/discover', discoverMeals);
router.get('/restaurants', getRestaurants);
router.get('/:itemId', getMealById);

export default router;
