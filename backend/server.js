const express = require("express");
const cors = require("cors");
const pool = require("./db"); // import db.js

const app = express();

app.use(cors());
app.use(express.json());

// Test DB connection
pool.connect()
  .then(() => console.log("Connected to PostgreSQL 🎉"))
  .catch(err => console.error("Connection error", err));

// Routes
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// Get all students
app.get("/api/students", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM students");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a student
app.post("/api/students", async (req, res) => {
  const { name, email } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO students (name, email) VALUES ($1, $2) RETURNING *",
      [name, email]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
