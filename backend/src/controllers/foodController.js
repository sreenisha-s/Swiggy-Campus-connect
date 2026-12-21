import { foodService } from '../services/foodService.js';

export const discoverMeals = async (req, res, next) => {
  try {
    const {
      budgetRange = '',
      maxTotal = '',
      dietary = 'all',
      query = '',
      restaurantId = '',
      college = '',
      includeUnavailable = 'false',
    } = req.query;

    const result = await foodService.discoverMeals({
      budgetRange,
      maxTotal: maxTotal ? Number(maxTotal) : null,
      dietary,
      query,
      restaurantId,
      college,
      includeUnavailable: includeUnavailable === 'true',
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurants = async (req, res, next) => {
  try {
    const data = foodService.getRestaurants(req.query.college || '');
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
};

export const getMealById = async (req, res, next) => {
  try {
    const item = foodService.getItemById(req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Meal item not found.' });
    }
    res.json({ success: true, item });
  } catch (error) {
    next(error);
  }
};
