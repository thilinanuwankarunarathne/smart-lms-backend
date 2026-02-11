import jwt from 'jsonwebtoken';
import { pool } from '../data/db.js';

export const loginAdmin = (req, res) => {
  const { username, password } = req.body;
  
  // Hardcoded admin credentials for simplicity
  if (username === "admin" && password === "admin123") {
    // Generate a token that expires in 2 hours
    const token = jwt.sign({ username, role: "admin" }, process.env.JWT_SECRET, { expiresIn: '2h' });
    return res.json({ message: "Login successful", token });
  }
  
  return res.status(401).json({ message: "Invalid credentials" });
};

export const addVideo = async (req, res) => {
  const { title, name, description, link } = req.body;
  
  try {
    const [result] = await pool.query(
      'INSERT INTO videos (title, name, description, link) VALUES (?, ?, ?, ?)',
      [title, name, description, link]
    );
    res.status(201).json({ message: "Video published successfully", videoId: result.insertId });
  } catch (error) {
    res.status(500).json({ error: "Failed to add video", details: error.message });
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

export const deleteVideo = (req, res) => {
  const { id } = req.params;
  const initialLength = db.videos.length;
  
  db.videos = db.videos.filter(v => v.id !== parseInt(id));

  if (db.videos.length === initialLength) return res.status(404).json({ message: "Video not found" });
  res.json({ message: "Video deleted successfully" });
};

// Add this inside controllers/adminController.js
export const getVideos = async (req, res) => {
  try {
    // Fetches all videos, newest first
    const [videos] = await pool.query('SELECT * FROM videos ORDER BY id DESC');
    res.status(200).json(videos);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to fetch videos." });
  }
};

// Add this inside controllers/adminController.js
export const getStudents = async (req, res) => {
  try {
    // Fetches all students, newest first
    const [students] = await pool.query('SELECT * FROM students ORDER BY id DESC');
    res.status(200).json(students);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to fetch students." });
  }
};