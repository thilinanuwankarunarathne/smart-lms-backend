import { pool } from '../data/db.js';

export const saveStudent = async (req, res) => {
  const { name, email, phoneNumber } = req.body;

  // 1. Ensure no fields are left blank
  if (!name || !email || !phoneNumber) {
    return res.status(400).json({ message: "Name, email, and phone number are required." });
  }

  // 2. Validate the email format using a standard Regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Please provide a valid email address." });
  }

  try {
    // 3. Check if the student is already registered
    const [existingStudent] = await pool.query(
      'SELECT id FROM students WHERE email = ?', 
      [email]
    );
    
    if (existingStudent.length > 0) {
       return res.status(409).json({ message: "A student with this email is already registered." });
    }

    // 4. Insert the new student into the database
    const [result] = await pool.query(
      'INSERT INTO students (name, email, phone_number) VALUES (?, ?, ?)',
      [name, email, phoneNumber]
    );
    
    res.status(201).json({ 
      message: "Student data saved successfully.", 
      studentId: result.insertId 
    });

  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to save student data." });
  }
};