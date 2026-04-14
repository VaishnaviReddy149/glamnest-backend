const express = require("express")
const router = express.Router()
const pool = require("../config/db")
const auth = require("../middleware/auth")

// GET all salons
router.get("/", async (req, res) => {
  try {
    const { category, search, rating } = req.query

    let query = "SELECT * FROM salons WHERE 1=1"
    const params = []

    if (search) {
      params.push(`%${search}%`)
      query += ` AND (name ILIKE $${params.length} OR description ILIKE $${params.length})`
    }

    if (rating) {
      params.push(parseFloat(rating))
      query += ` AND rating >= $${params.length}`
    }

    query += " ORDER BY rating DESC"

    const result = await pool.query(query, params)
    res.json(result.rows)
  } catch (err) {
    console.error("Get salons error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

// GET single salon
router.get("/:id", async (req, res) => {
  try {
    const salon = await pool.query(
      "SELECT * FROM salons WHERE id = $1",
      [req.params.id]
    )

    if (salon.rows.length === 0) {
      return res.status(404).json({ message: "Salon not found" })
    }

    const services = await pool.query(
      "SELECT * FROM services WHERE salon_id = $1",
      [req.params.id]
    )

    const reviews = await pool.query(
      `SELECT r.*, u.name as user_name 
       FROM reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.salon_id = $1 
       ORDER BY r.created_at DESC`,
      [req.params.id]
    )

    res.json({
      ...salon.rows[0],
      services: services.rows,
      reviews: reviews.rows,
    })
  } catch (err) {
    console.error("Get salon error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

// CREATE salon (business owners only)
router.post("/", auth, async (req, res) => {
  const { name, description, address, city, phone, email, image_url } = req.body

  try {
    if (req.user.role !== "business") {
      return res.status(403).json({ message: "Only business owners can create salons" })
    }

    const result = await pool.query(
      `INSERT INTO salons (owner_id, name, description, address, city, phone, email, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [req.user.id, name, description, address, city, phone, email, image_url]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error("Create salon error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

// UPDATE salon
router.put("/:id", auth, async (req, res) => {
  const { name, description, address, city, phone, email, image_url } = req.body

  try {
    const salon = await pool.query(
      "SELECT * FROM salons WHERE id = $1 AND owner_id = $2",
      [req.params.id, req.user.id]
    )

    if (salon.rows.length === 0) {
      return res.status(403).json({ message: "Not authorized" })
    }

    const result = await pool.query(
      `UPDATE salons SET name=$1, description=$2, address=$3, city=$4, phone=$5, email=$6, image_url=$7
       WHERE id=$8 RETURNING *`,
      [name, description, address, city, phone, email, image_url, req.params.id]
    )

    res.json(result.rows[0])
  } catch (err) {
    console.error("Update salon error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router