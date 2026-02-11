import express from 'express';
import { loginAdmin, addVideo, updateVideo, deleteVideo,getVideos,getStudents } from '../controllers/adminController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/videos', getVideos);

router.post('/login', loginAdmin);
router.post('/videos', verifyAdmin, addVideo);
router.put('/videos/:id', verifyAdmin, updateVideo);
router.delete('/videos/:id', verifyAdmin, deleteVideo);

router.get('/students', verifyAdmin, getStudents);

export default router;