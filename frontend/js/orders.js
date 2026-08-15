async function loadOrders() {

  const table =
    document.getElementById("ordersTable");

  try {

    const data =
      await apiRequest("/orders");

    if (!data.orders.length) {

      table.innerHTML = `
        <tr>
          <td colspan="7">
            No orders yet.
          </td>
        </tr>
      `;

      return;
    }

    table.innerHTML = "";

    data.orders.forEach(order => {

      const row =
        document.createElement("tr");

      const statusClass =
        `status status-${order.status}`;

      row.innerHTML = `
        <td>#${order.id}</td>

        <td>
          ${escapeHtml(order.platform)}
        </td>

        <td>
          ${escapeHtml(order.service_name)}
        </td>

        <td>
          ${order.quantity}
        </td>

        <td>
          ${Number(order.price).toFixed(2)} DH
        </td>

        <td>
          <span class="${statusClass}">
            ${escapeHtml(order.status)}
          </span>
        </td>

        <td>
          ${new Date(order.created_at)
            .toLocaleDateString()}
        </td>
      `;

      table.appendChild(row);

    });

  } catch (error) {

    table.innerHTML = `
      <tr>
        <td colspan="7">
          ${escapeHtml(error.message)}
        </td>
      </tr>
    `;

  }
}


function escapeHtml(value) {

  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


loadOrders();