async function loadDashboard() {
  try {
    /*
      First check the current user.
    */
    const me = await apiRequest("/auth/me");

    if (me.user.role === "admin") {
      window.location.href = "../admin/dashboard.html";
      return;
    }

    document.getElementById("welcome").textContent =
      `Welcome back, ${me.user.username}`;

    document.getElementById("balance").textContent =
      `${Number(me.user.balance || 0).toFixed(2)} DH`;

    /*
      Load user's orders.
    */
    const ordersData = await apiRequest("/orders");

    const orders = ordersData.orders;

    document.getElementById("totalOrders").textContent =
      orders.length;

    document.getElementById("pendingOrders").textContent =
      orders.filter(order => order.status === "pending").length;

  } catch (error) {

    console.error(error);

    /*
      If authentication fails,
      return the user to login.
    */
    window.location.href = "../login.html";
  }
}

document
  .getElementById("logoutBtn")
  .addEventListener("click", async () => {

    try {
      await apiRequest("/auth/logout", {
        method: "POST"
      });
    } finally {
      window.location.href = "../login.html";
    }
  });

loadDashboard();