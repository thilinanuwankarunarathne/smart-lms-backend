import express from 'express';
import { saveStudent } from '../controllers/studentController.js';

const router = express.Router();

// The full URL for this will be: http://localhost:5000/api/student/register
router.post('/register', saveStudent);

export default router;