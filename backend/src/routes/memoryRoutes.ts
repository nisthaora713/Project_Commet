import express from 'express';
import { getGroupMemories, createMemory, deleteMemory } from '../controllers/memoryController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/:groupId', protect, getGroupMemories);
router.post('/', protect, createMemory);
router.delete('/:id', protect, deleteMemory);

export default router;
