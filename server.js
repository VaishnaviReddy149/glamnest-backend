const express = require("express")
const cors = require("cors")
require("dotenv").config()

const app = express()

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}))
app.use(express.json())

// Routes
app.use("/api/auth", require("./src/routes/auth"))
app.use("/api/salons", require("./src/routes/salons"))
app.use("/api/bookings", require("./src/routes/bookings"))
app.use("/api/reviews", require("./src/routes/reviews"))

// Health check
app.get("/", (req, res) => {
  res.json({ message: "GlamNest API is running 🌸" })
})

// Start server
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`GlamNest backend running on http://localhost:${PORT}`)
})