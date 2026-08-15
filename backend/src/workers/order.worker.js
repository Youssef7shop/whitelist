const pool = require("../config/database");

async function processPendingOrders() {

  const result = await pool.query(`
    SELECT
      o.*,
      s.name AS service_name
    FROM orders o
    JOIN services s
      ON s.id = o.service_id
    WHERE o.status = 'pending'
    ORDER BY o.created_at ASC
    LIMIT 10
  `);

  for (const order of result.rows) {

    try {

      await pool.query(
        `
        UPDATE orders
        SET status = 'processing',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        `,
        [order.id]
      );

      /*
        Provider integration goes here.

        Example:

        const providerOrder =
          await provider.createOrder({
            serviceId: order.service_id,
            target: order.target,
            quantity: order.quantity
          });

        Save providerOrder.id in the database.
      */

      console.log(
        `Processing order #${order.id}`
      );

    } catch (error) {

      console.error(
        `Order #${order.id} failed:`,
        error.message
      );

      await pool.query(
        `
        UPDATE orders
        SET status = 'failed',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        `,
        [order.id]
      );

    }
  }
}


setInterval(
  processPendingOrders,
  10 * 1000
);

processPendingOrders();