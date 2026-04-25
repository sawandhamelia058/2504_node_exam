const db = require('../config/db');

class OrderAddress {
  constructor(attributes = {}) {
    Object.assign(this, attributes);
  }

  static async findByOrderId(orderId) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM order_addresses WHERE order_id = ?',
      [orderId]
    );
    return rows.map(row => new OrderAddress(row));
  }

  static async create(addressData) {
    const fields = Object.keys(addressData).join(',');
    const placeholders = Object.keys(addressData).map(() => '?').join(',');
    const values = Object.values(addressData);
    
    const [result] = await db.getPool().query(
      `INSERT INTO order_addresses (${fields}) VALUES (${placeholders})`,
      values
    );
    
    return new OrderAddress({ id: result.insertId, ...addressData });
  }

  static async createMultiple(addressesData) {
    const createdAddresses = [];
    for (const addressData of addressesData) {
      const address = await this.create(addressData);
      createdAddresses.push(address);
    }
    return createdAddresses;
  }

  static async deleteByOrderId(orderId) {
    const [result] = await db.getPool().query(
      'DELETE FROM order_addresses WHERE order_id = ?',
      [orderId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = OrderAddress;
