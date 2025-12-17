import express from 'express';
import { registerUser, loginUser, getMe, updateProfile, getUserByUniqueId } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/u/:uniqueId', protect, getUserByUniqueId);

export default router;
