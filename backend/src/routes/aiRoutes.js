import { Router } from 'express';
import { chatWithAssistant } from '../controllers/aiController.js';

const router = Router();

// Accessible from homepage and all modules; optional auth handled gracefully
router.post('/chat', chatWithAssistant);

export default router;
