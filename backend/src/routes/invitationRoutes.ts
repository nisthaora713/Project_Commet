import express from 'express';
import { sendInvite, getMyInvites, respondToInvite } from '../controllers/invitationController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/send', protect, sendInvite);
router.get('/my', protect, getMyInvites);
router.post('/respond', protect, respondToInvite);

export default router;
