import express from 'express';
import { loginAdmin, addVideo, updateVideo, deleteVideo,getVideos,getStudents,getVideoById,getStudentReport,deleteStudent } from '../controllers/adminController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';
import { logout } from '../controllers/authController.js';

const router = express.Router();

router.get('/videos', getVideos);

router.post('/login', loginAdmin);
router.post('/videos', verifyAdmin, addVideo);
router.put('/videos/:id', verifyAdmin, updateVideo);
router.delete('/videos/:id', verifyAdmin, deleteVideo);

router.get('/students', verifyAdmin, getStudents);
router.get('/videos/:id', getVideoById);
router.get('/student-report/:studentId',getStudentReport);
router.post('/logout', logout);
router.delete('/students/:id', deleteStudent)

export default router;