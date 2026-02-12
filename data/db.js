import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'rootihT22##',
  database: 'smart_lms',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log("Connected to MySQL Database Pool");

// db.js

// import mysql from 'mysql2/promise';
// import dotenv from 'dotenv';

// dotenv.config();

// // Add 'export' right here!
// export const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   port: process.env.DB_PORT || 4000,
//   ssl: {
//     rejectUnauthorized: true // Required for TiDB Cloud
//   },
//   waitForConnections: true,
//   connectionLimit: 10
// });