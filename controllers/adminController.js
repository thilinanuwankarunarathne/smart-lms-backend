import { GoogleGenerativeAI } from "@google/generative-ai";
import jwt from 'jsonwebtoken';
import { pool } from '../data/db.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const loginAdmin = (req, res) => {
  const { username, password } = req.body;
  
  if (username === "admin" && password === "admin123") {
    // Generate a token that expires in 2 hours
    const token = jwt.sign({ username, role: "admin" }, process.env.JWT_SECRET, { expiresIn: '2h' });
    return res.json({ message: "Login successful", token });
  }
  
  return res.status(401).json({ message: "Invalid credentials" });
};

export const addVideo = async (req, res) => {
  const { title, name, description, link, class_date, class_type } = req.body;
  
  try {
    const [result] = await pool.query(
      'INSERT INTO videos (title, name, description, link, class_date, class_type) VALUES (?, ?, ?, ?, ?, ?)',
      [title, name, description, link, class_date, class_type]
    );
    res.status(201).json({ 
      message: "Lesson published successfully", 
      videoId: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to add lesson", details: error.message });
  }
};


export const getVideoById = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query('SELECT * FROM videos WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching video:", error);
    res.status(500).json({ error: "Server error fetching lesson details" });
  }
};

export const updateVideo = (req, res) => {
  const { id } = req.params;
  const { title, name, description, link } = req.body;
  
  const videoIndex = db.videos.findIndex(v => v.id === parseInt(id));
  if (videoIndex === -1) return res.status(404).json({ message: "Video not found" });

  db.videos[videoIndex] = { ...db.videos[videoIndex], title, name, description, link };
  res.json({ message: "Video updated successfully", video: db.videos[videoIndex] });
};

export const deleteVideo = async (req, res) => {
  const { id } = req.params;

  try {
    const [video] = await pool.query("SELECT id FROM videos WHERE id = ?", [id]);
    
    if (video.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "Lesson not found." 
      });
    }

    await pool.query("DELETE FROM videos WHERE id = ?", [id]);

    res.status(200).json({ 
      success: true, 
      message: "Lesson deleted successfully from the system." 
    });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error while deleting lesson." 
    });
  }
};


export const getVideos = async (req, res) => {
  try {
    const [videos] = await pool.query('SELECT * FROM videos ORDER BY id DESC');
    res.status(200).json(videos);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to fetch videos." });
  }
};

export const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM students');
    const totalStudents = countResult[0].total;
    const totalPages = Math.ceil(totalStudents / limit);

    const [students] = await pool.query(
      'SELECT * FROM students ORDER BY id DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    res.status(200).json({
      students,
      totalPages,
      currentPage: page,
      totalStudents
    });
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to fetch students." });
  }
};
async function listModels() {
    console.log("🔍 Testing Gemini API Connection...",genAI);
  try {

const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent("Say hello");
    console.log("✅ Connection Successful! Response:", result.response.text());
  } catch (error) {
    console.error("❌ Connection Failed.");
    console.error("Status:", error.status);
    console.error("Message:", error.message);
  }
}

listModels();
export const getStudentReport = async (req, res) => {
  const { studentId } = req.params;

  try {
    const [responses] = await pool.query(`
      SELECT q.category, q.question_text, sr.student_answer, sr.is_correct
      FROM student_responses sr
      JOIN questions q ON sr.question_id = q.id
      WHERE sr.student_id = ?`, [studentId]);

    if (responses.length === 0) {
      return res.status(404).json({ message: "No data found for this student." });
    }

    const reportContext = responses.map(r => 
      `Category: ${r.category} | Q: ${r.question_text} | Answer: ${r.student_answer} | Result: ${r.is_correct ? 'Correct' : 'Incorrect'}`
    ).join('\n');

const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `
      You are an expert Educational Psychologist and Language Learning Consultant. 
      Analyze the following student assessment data for a cybersecurity course, which includes their answers to various questions categorized as Visual, Auditory, or Kinesthetic.:
      
      ${reportContext}

      Please provide a detailed report in JSON format ONLY (no markdown backticks). 
      The JSON must include numerical scores (0-100) for charts and follow this exact structure:
      {
        "scores": {
          "auditory": number,
          "visual": number,
          "kinesthetic": number
        },
        "learning_style": "Primary style name (e.g. Visual Learner)",
        "auditory_analysis": "Summary of listening skills",
        "visual_analysis": "Summary of visual pattern recognition",
        "kinesthetic_analysis": "Summary of practical application skills",
        "strengths": ["list", "of", "strengths"],
        "weaknesses": ["list", "of", "areas", "needing", "work"],
        "suggestions": ["Short actionable step 1", "Short actionable step 2", "Short actionable step 3"],
        "ai_suggestion": "One final powerful executive summary insight"
      }`;


    const result = await model.generateContent(prompt);
    let reportText = result.response.text();
    
    // Safety check to remove markdown code blocks if Gemini includes them
    const cleanedJson = reportText.replace(/```json|```/g, "").trim();

    const jsonReport = JSON.parse(cleanedJson);

    res.json(jsonReport);
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to generate AI report" });
  }
};

export const deleteStudent = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.status(200).json({ message: "Student deleted successfully." });
  } catch (error) {
    console.error("Database error during deletion:", error);
    res.status(500).json({ error: "Failed to delete student." });
  }
};
