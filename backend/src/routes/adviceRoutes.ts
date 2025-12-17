import express from 'express';
import { getMonthlyAdvice } from '../controllers/adviceController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, getMonthlyAdvice);

export default router;
