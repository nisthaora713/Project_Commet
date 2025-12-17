import express from 'express';
import { getUserReminders, createReminder, markReminderRead, triggerReminder } from '../controllers/reminderController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, getUserReminders);
router.post('/', protect, createReminder);
router.put('/:id/read', protect, markReminderRead);
router.post('/:id/trigger', protect, triggerReminder);

export default router;
