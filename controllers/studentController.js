import { pool } from '../data/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Use a secure key in production (e.g., from .env)
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_change_this';

// ==========================================
// 1. REGISTER STUDENT
// ==========================================
export const registerStudent = async (req, res) => {
  // We added 'password' to the destructuring here
  const { name, email, phoneNumber, password } = req.body;

  try {
    // 1. Check if user already exists
    const [existing] = await pool.query('SELECT * FROM students WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "Student already registered with this email" });
    }

    // 2. Hash the password (Security Best Practice)
    // If no password provided (old frontend), use a default or handle error
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || "default123", salt);

    // 3. Save to DB
    const [result] = await pool.query(
      'INSERT INTO students (name, email, phone_number, password) VALUES (?, ?, ?, ?)',
      [name, email, phoneNumber, hashedPassword]
    );

    // 4. Create Token immediately
    const token = jwt.sign({ id: result.insertId, email }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({ 
      message: "Registration successful", 
      studentId: result.insertId,
      token 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during registration" });
  }
};

// ==========================================
// 2. LOGIN STUDENT
// ==========================================
export const loginStudent = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find student
    const [users] = await pool.query('SELECT * FROM students WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const student = users[0];

    // 2. Check Password
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 3. Generate Token
    const token = jwt.sign({ id: student.id, email: student.email }, JWT_SECRET, { expiresIn: '30d' });

    res.json({ 
      message: "Login successful", 
      studentId: student.id,
      name: student.name,
      token 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during login" });
  }
};