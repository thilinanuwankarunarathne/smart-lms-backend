import express from 'express';

// 1. Auth Functions (from studentController)
import { registerStudent, loginStudent } from '../controllers/studentController.js';

// 2. Test Functions (from testController)
// MAKE SURE THIS PATH IS CORRECT. If you put submitTest in studentController, change this path.
import { getQuestionsByCategory, submitTest } from '../controllers/testController.js';

const router = express.Router();

// --- Auth Routes ---
router.post('/register', registerStudent);
router.post('/login', loginStudent);

// --- Test Routes ---
// This handles fetching questions: /api/student/test/visual
router.get('/test/:category', getQuestionsByCategory);

// This handles the submission: /api/student/test/submit  <-- THIS WAS LIKELY MISSING
router.post('/test/submit', submitTest);

export default router;