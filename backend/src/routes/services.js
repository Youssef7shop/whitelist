const express = require("express");
const pool = require("../config/database");

const router = express.Router();

// Public: get active services
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        platform,
        name,
        description,
        price_per_1000,
        min_quantity,
        max_quantity
      FROM services
      WHERE status = 'active'
      ORDER BY id DESC
    `);

    res.json({
      success: true,
      services: result.rows
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load services"
    });
  }
});

module.exports = router;