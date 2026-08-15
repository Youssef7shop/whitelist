class ProviderInterface {
  async createOrder() {
    throw new Error("createOrder() not implemented");
  }

  async getOrderStatus() {
    throw new Error("getOrderStatus() not implemented");
  }
}

module.exports = ProviderInterface;