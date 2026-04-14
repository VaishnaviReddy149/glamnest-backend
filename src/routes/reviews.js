const express = require("express")
const router = express.Router()
const pool = require("../config/db")
const auth = require("../middleware/auth")

// CREATE review
router.post("/", auth, async (req, res) => {
  const { salon_id, rating, comment } = req.body

  try {
    // Check if already reviewed
    const existing = await pool.query(
      "SELECT * FROM reviews WHERE user_id=$1 AND salon_id=$2",
      [req.user.id, salon_id]
    )

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "You have already reviewed this salon" })
    }

    // Save review
    const result = await pool.query(
      "INSERT INTO reviews (user_id, salon_id, rating, comment) VALUES ($1,$2,$3,$4) RETURNING *",
      [req.user.id, salon_id, rating, comment]
    )

    // Update salon average rating
    await pool.query(
      `UPDATE salons SET 
        rating = (SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE salon_id=$1),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE salon_id=$1)
       WHERE id=$1`,
      [salon_id]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error("Review error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

// GET reviews for a salon
router.get("/:salon_id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.salon_id=$1
       ORDER BY r.created_at DESC`,
      [req.params.salon_id]
    )

    res.json(result.rows)
  } catch (err) {
    console.error("Get reviews error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router