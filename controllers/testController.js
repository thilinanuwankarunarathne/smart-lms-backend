import { pool } from '../data/db.js';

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


export const submitTest = async (req, res) => {

  const { studentId, answers } = req.body; 

  if (!studentId || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: "Invalid data format. Missing studentId or answers array." });
  }

  try {
    let score = 0;
    
    const [studentCheck] = await pool.query('SELECT id FROM students WHERE id = ?', [studentId]);
    if (studentCheck.length === 0) {
      return res.status(404).json({ error: `Student ID ${studentId} not found in database.` });
    }

    for (const ans of answers) {
      const [qRows] = await pool.query('SELECT correct_answer FROM questions WHERE id = ?', [ans.questionId]);
      
      if (qRows.length > 0) {
        const correct = qRows[0].correct_answer;
   
        const studentAnsClean = (ans.answer || "").trim().toLowerCase();
        const correctAnsClean = (correct || "").trim().toLowerCase();

        let isCorrect = studentAnsClean === correctAnsClean;
        
        if (isCorrect) score++;

        await pool.query(
          'INSERT INTO student_responses (student_id, question_id, student_answer, is_correct) VALUES (?, ?, ?, ?)',
          [studentId, ans.questionId, ans.answer || "", isCorrect]
        );
      }
    }

    res.json({ message: "Test submitted successfully", score });

  } catch (error) {
    console.error("❌ SUBMIT ERROR:", error); 
    res.status(500).json({ error: error.message, details: error.sqlMessage });
  }
};