import express from 'express';

import { registerStudent, loginStudent } from '../controllers/studentController.js';

import { getQuestionsByCategory, submitTest } from '../controllers/testController.js';

const router = express.Router();

router.post('/register', registerStudent);
router.post('/login', loginStudent);


router.get('/test/:category', getQuestionsByCategory);

router.post('/test/submit', submitTest);

export default router;