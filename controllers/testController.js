import { pool } from '../data/db.js';

// 1. Get Questions by Category (Visual, Auditory, Kinesthetic)
export const getQuestionsByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const [questions] = await pool.query(
      'SELECT id, category, question_text, question_type, options FROM questions WHERE category = ?', 
      [category]
    );
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Submit Answers & Grade Them
export const submitTest = async (req, res) => {
  console.log("📥 Received Submission:", req.body); // DEBUG LOG 1

  const { studentId, answers } = req.body; 

  if (!studentId || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: "Invalid data format. Missing studentId or answers array." });
  }

  try {
    let score = 0;
    
    // 1. Check if Student Exists
    const [studentCheck] = await pool.query('SELECT id FROM students WHERE id = ?', [studentId]);
    if (studentCheck.length === 0) {
      return res.status(404).json({ error: `Student ID ${studentId} not found in database.` });
    }

    // 2. Loop through answers
    for (const ans of answers) {
      // Get correct answer from DB
      const [qRows] = await pool.query('SELECT correct_answer FROM questions WHERE id = ?', [ans.questionId]);
      
      if (qRows.length > 0) {
        const correct = qRows[0].correct_answer;
        
        // clean strings for comparison (remove spaces, lowercase)
        const studentAnsClean = (ans.answer || "").trim().toLowerCase();
        const correctAnsClean = (correct || "").trim().toLowerCase();

        let isCorrect = studentAnsClean === correctAnsClean;
        
        if (isCorrect) score++;

        // Save Response to DB
        await pool.query(
          'INSERT INTO student_responses (student_id, question_id, student_answer, is_correct) VALUES (?, ?, ?, ?)',
          [studentId, ans.questionId, ans.answer || "", isCorrect]
        );
      }
    }

    console.log(`✅ Test Graded. Score: ${score}`); // DEBUG LOG 2
    res.json({ message: "Test submitted successfully", score });

  } catch (error) {
    console.error("❌ SUBMIT ERROR:", error); // THIS WILL SHOW THE REAL ERROR IN TERMINAL
    res.status(500).json({ error: error.message, details: error.sqlMessage });
  }
};