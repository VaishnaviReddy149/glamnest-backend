const express = require("express")
const router = express.Router()
const pool = require("../config/db")
const auth = require("../middleware/auth")

// CREATE booking
router.post("/", auth, async (req, res) => {
  const { salon_id, service_id, booking_date, booking_time, notes } = req.body

  try {
    const result = await pool.query(
      `INSERT INTO bookings (user_id, salon_id, service_id, booking_date, booking_time, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, salon_id, service_id, booking_date, booking_time, notes]
    )

    res.status(201).json({
      message: "Booking confirmed successfully",
      booking: result.rows[0],
    })
  } catch (err) {
    console.error("Booking error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

// GET my bookings
router.get("/my", auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, s.name as salon_name, s.address as salon_address,
              sv.name as service_name, sv.price as service_price
       FROM bookings b
       JOIN salons s ON b.salon_id = s.id
       JOIN services sv ON b.service_id = sv.id
       WHERE b.user_id = $1
       ORDER BY b.booking_date DESC`,
      [req.user.id]
    )

    res.json(result.rows)
  } catch (err) {
    console.error("Get bookings error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

// UPDATE booking status
router.put("/:id/status", auth, async (req, res) => {
  const { status } = req.body

  try {
    const result = await pool.query(
      "UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *",
      [status, req.params.id]
    )

    res.json(result.rows[0])
  } catch (err) {
    console.error("Update booking error:", err.message)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router