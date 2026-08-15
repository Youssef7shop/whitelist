const express = require("express");

const pool = require("../config/database");
const authenticate = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");

const router = express.Router();

router.use(authenticate);
router.use(requireAdmin);

// Dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const users = await pool.query(
      "SELECT COUNT(*) FROM users"
    );

    const orders = await pool.query(
      "SELECT COUNT(*) FROM orders"
    );

    const pending = await pool.query(
      "SELECT COUNT(*) FROM orders WHERE status = 'pending'"
    );

    const completed = await pool.query(
      "SELECT COUNT(*) FROM orders WHERE status = 'completed'"
    );

    const revenue = await pool.query(
      "SELECT COALESCE(SUM(price), 0) AS total FROM orders WHERE status = 'completed'"
    );

    res.json({
      success: true,
      statistics: {
        users: Number(users.rows[0].count),
        orders: Number(orders.rows[0].count),
        pending: Number(pending.rows[0].count),
        completed: Number(completed.rows[0].count),
        revenue: Number(revenue.rows[0].total)
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load dashboard"
    });
  }
});

// Get all orders
router.get("/orders", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        o.id,
        o.target,
        o.quantity,
        o.price,
        o.status,
        o.created_at,
        u.username,
        u.email,
        s.platform,
        s.name AS service_name
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN services s ON s.id = o.service_id
      ORDER BY o.created_at DESC
    `);

    res.json({
      success: true,
      orders: result.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load orders"
    });
  }
});

// Update order status
router.patch("/orders/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "processing",
      "completed",
      "cancelled",
      "failed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    const result = await pool.query(
      `UPDATE orders
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.json({
      success: true,
      order: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not update order"
    });
  }
});

// Get users
router.get("/users", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        username,
        email,
        role,
        balance,
        status,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      users: result.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load users"
    });
  }
});

// Get notifications
router.get("/notifications", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM notifications
      ORDER BY created_at DESC
      LIMIT 100
    `);

    res.json({
      success: true,
      notifications: result.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not load notifications"
    });
  }
});

module.exports = router;