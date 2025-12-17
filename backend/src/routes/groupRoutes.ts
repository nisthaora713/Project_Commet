import express from 'express';
import {
    createGroup, getGroups, joinGroup, addMember, getGroupById, getGroupChat, sendGroupMessage, getGroupChallenges, addGroupChallenge, deleteGroup, kickMember, assignGroupHabit,
    syncGroupHabit,
    completeGroupChallenge,
    updateGroup
} from '../controllers/groupController';
import { protect } from '../middleware/authMiddleware';
import multer from 'multer';
import path from 'path';

// Multer storage with filename normalization and file filters for video
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const base = path.basename(file.originalname, ext).replace(/[^a-z0-9\-_.]/gi, '_');
        cb(null, `${Date.now()}-${base}${ext}`);
    }
});

const fileFilter = (req: any, file: any, cb: any) => {
    // Accept video mime types
    if (file.mimetype && file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Only video files are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB limit

const router = express.Router();

router.route('/').post(protect, createGroup).get(protect, getGroups);
router.post('/join', protect, joinGroup);
router.post('/add-member', protect, addMember);
router.post('/:groupId/kick', protect, kickMember);
// Upload proof video/file for a challenge
router.post('/:groupId/challenges/:challengeId/proofs', protect, upload.single('file'), (req, res, next) => {
    // delegate to controller's addChallengeProof
    // dynamically import to avoid circular issues
    const { addChallengeProof } = require('../controllers/groupController');
    return addChallengeProof(req, res, next);
});
router.post('/:groupId/challenges', protect, addGroupChallenge);
router.put('/:groupId', protect, updateGroup);
router.post('/:groupId/challenges/:challengeId/complete', protect, completeGroupChallenge);
router.post('/:groupId/assign-habit', protect, assignGroupHabit);
router.post('/:groupId/sync-habit', protect, syncGroupHabit);

router.get('/:id', protect, getGroupById);
router.delete('/:id', protect, deleteGroup);
router.get('/:id/chat', protect, getGroupChat);
router.post('/:id/chat', protect, sendGroupMessage);

export default router;
