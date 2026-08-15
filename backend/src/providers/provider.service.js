const ProviderInterface = require("./provider.interface");

class ProviderService extends ProviderInterface {

  constructor(config) {
    super();

    this.apiUrl = config.apiUrl;
    this.apiKey = config.apiKey;
  }

  async createOrder({
    serviceId,
    target,
    quantity
  }) {

    /*
      Implement the provider's documented API here.

      Do not expose this API key to the frontend.
    */

    throw new Error(
      "Provider API adapter not configured"
    );
  }

  async getOrderStatus(providerOrderId) {

    throw new Error(
      "Provider status API not configured"
    );
  }
}

module.exports = ProviderService;
require("dotenv").config();

class ProviderService {

  constructor() {

    this.apiKey =
      process.env.PROVIDER_API_KEY;

    this.apiUrl =
      process.env.PROVIDER_API_URL;
  }

  async createOrder(order) {

    const response = await fetch(
      this.apiUrl + "/orders",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          "Authorization":
            `Bearer ${this.apiKey}`
        },

        body: JSON.stringify({
          service: order.serviceId,
          target: order.target,
          quantity: order.quantity
        })
      }
    );

    if (!response.ok) {
      throw new Error(
        "Provider request failed"
      );
    }

    return response.json();
  }
}

module.exports = ProviderService;