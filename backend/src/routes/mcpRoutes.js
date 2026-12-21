import { Router } from 'express';
import {
  getMcpStatus,
  startMcpAuth,
  handleMcpCallback,
  disconnectMcp,
} from '../controllers/mcpController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/status', getMcpStatus);
router.get('/callback', handleMcpCallback);
router.post('/auth/start', protect, startMcpAuth);
router.post('/disconnect', protect, disconnectMcp);

export default router;
