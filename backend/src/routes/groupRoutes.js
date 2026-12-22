import { Router } from 'express';
import {
  createGroup,
  listGroups,
  getGroupByCode,
  joinGroup,
  addItemToGroup,
  removeItemFromGroup,
  updateGroupStatus,
  updateGroupSplitMode,
} from '../controllers/groupController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', listGroups);
router.get('/:code', getGroupByCode);

router.use(protect);
router.post('/', createGroup);
router.post('/:code/join', joinGroup);
router.post('/:code/items', addItemToGroup);
router.delete('/:code/items/:itemSubId', removeItemFromGroup);
router.patch('/:code/status', updateGroupStatus);
router.patch('/:code/split', updateGroupSplitMode);

export default router;
