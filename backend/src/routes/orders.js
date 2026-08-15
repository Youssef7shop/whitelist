const express = require("express");
const pool = require("../config/database");

const authenticate = require("../middleware/auth");

const router = express.Router();

/*
  Calculate price on the server.
  Never trust the price sent by the frontend.
*/
function calculatePrice(pricePer1000, quantity) {
  return Number((Number(pricePer1000) * quantity / 1000).toFixed(2));
}

// Create order
router.post("/", authenticate, async (req, res) => {
  const client = await pool.connect();

  try {
    const { serviceId, target, quantity } = req.body;

    if (!serviceId || !target || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Service, target and quantity are required"
      });
    }

    const numericQuantity = Number(quantity);

    if (!Number.isInteger(numericQuantity) || numericQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity"
      });
    }

    await client.query("BEGIN");

    const serviceResult = await client.query(
      `SELECT *
       FROM services
       WHERE id = $1
       AND status = 'active'
       FOR UPDATE`,
      [serviceId]
    );

    const service = serviceResult.rows[0];

    if (!service) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    if (
      numericQuantity < service.min_quantity ||
      numericQuantity > service.max_quantity
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: `Quantity must be between ${service.min_quantity} and ${service.max_quantity}`
      });
    }

    const price = calculatePrice(
      service.price_per_1000,
      numericQuantity
    );

    const userResult = await client.query(
      `SELECT id, balance, status
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      [req.user.id]
    );

    const user = userResult.rows[0];

    if (!user || user.status !== "active") {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "Account is not active"
      });
    }

    if (Number(user.balance) < price) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Insufficient balance"
      });
    }

    const orderResult = await client.query(
      `INSERT INTO orders
       (user_id, service_id, target, quantity, price, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [
        req.user.id,
        serviceId,
        target,
        numericQuantity,
        price
      ]
    );

    await client.query(
      `UPDATE users
       SET balance = balance - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [price, req.user.id]
    );

    await client.query(
      `INSERT INTO notifications
       (type, title, message)
       VALUES ($1, $2, $3)`,
      [
        "NEW_ORDER",
        "New Order",
        `User ${req.user.username} created order #${orderResult.rows[0].id}`
      ]
    );

    await client.query(
      `INSERT INTO activity_logs
       (user_id, event, device)
       VALUES ($1, $2, $3)`,
      [
        req.user.id,
        "ORDER_CREATED",
        req.headers["user-agent"] || "unknown"
      ]
    );

    await client.query("COMMIT");

    /*
      Emit realtime event if Socket.IO is available.
    */
    const io = req.app.get("io");

    if (io) {
      io.to("admins").emit("new_order", {
        order: orderResult.rows[0],
        username: req.user.username,
        service: service.name,
        platform: service.platform
      });
    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: orderResult.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not create order"
    });

  } finally {
    client.release();
  }
});

// Get current user's orders
router.get("/", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        o.id,
        o.target,
        o.quantity,
        o.price,
        o.status,
        o.created_at,
        s.platform,
        s.name AS service_name
       FROM orders o
       JOIN services s ON s.id = o.service_id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );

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

// Get one order
router.get("/:id", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        o.*,
        s.platform,
        s.name AS service_name
       FROM orders o
       JOIN services s ON s.id = o.service_id
       WHERE o.id = $1
       AND o.user_id = $2`,
      [req.params.id, req.user.id]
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
      message: "Could not load order"
    });
  }
});

module.exports = router;