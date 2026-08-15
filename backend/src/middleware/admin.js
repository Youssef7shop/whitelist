function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }

  next();
}

module.exports = requireAdmin;
// Get all services
router.get("/services", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM services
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


// Create service
router.post("/services", async (req, res) => {
  try {
    const {
      platform,
      name,
      description,
      price_per_1000,
      min_quantity,
      max_quantity
    } = req.body;

    if (
      !platform ||
      !name ||
      price_per_1000 == null ||
      !min_quantity ||
      !max_quantity
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    const result = await pool.query(
      `
      INSERT INTO services
      (
        platform,
        name,
        description,
        price_per_1000,
        min_quantity,
        max_quantity,
        status
      )
      VALUES ($1,$2,$3,$4,$5,$6,'active')
      RETURNING *
      `,
      [
        platform,
        name,
        description || "",
        price_per_1000,
        min_quantity,
        max_quantity
      ]
    );

    res.status(201).json({
      success: true,
      service: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not create service"
    });
  }
});


// Update service
router.patch("/services/:id", async (req, res) => {
  try {
    const {
      platform,
      name,
      description,
      price_per_1000,
      min_quantity,
      max_quantity,
      status
    } = req.body;

    const result = await pool.query(
      `
      UPDATE services
      SET
        platform = COALESCE($1, platform),
        name = COALESCE($2, name),
        description = COALESCE($3, description),
        price_per_1000 = COALESCE($4, price_per_1000),
        min_quantity = COALESCE($5, min_quantity),
        max_quantity = COALESCE($6, max_quantity),
        status = COALESCE($7, status),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
      `,
      [
        platform,
        name,
        description,
        price_per_1000,
        min_quantity,
        max_quantity,
        status,
        req.params.id
      ]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.json({
      success: true,
      service: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not update service"
    });
  }
});
router.patch("/notifications/:id/read", async (req, res) => {
  try {
    const result = await pool.query(
      `
      UPDATE notifications
      SET is_read = TRUE
      WHERE id = $1
      RETURNING *
      `,
      [req.params.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    res.json({
      success: true,
      notification: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Could not update notification"
    });
  }
});
module.exports = function requireAdmin(req, res, next) {

  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required"
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }

  next();
};
module.exports = function requireAdmin(
  req,
  res,
  next
) {

  if (!req.session.user) {

    return res.status(401).json({
      success: false,
      message: "Authentication required"
    });
  }

  if (
    req.session.user.role !== "admin"
  ) {

    return res.status(403).json({
      success: false,
      message: "Admin access denied"
    });
  }

  next();
};