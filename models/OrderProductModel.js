const db = require('../config/db');

class OrderProduct {
  constructor(attributes = {}) {
    Object.assign(this, attributes);
  }

  static async findByOrderId(orderId) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM order_products WHERE order_id = ?', [orderId]
    );
    return rows.map(row => new OrderProduct(row));
  }

  static async create(orderProductData) {
    const fields = Object.keys(orderProductData).join(',');
    const placeholders = Object.keys(orderProductData).map(() => '?').join(',');
    const values = Object.values(orderProductData);
    
    const [result] = await db.getPool().query(
      `INSERT INTO order_products (${fields}) VALUES (${placeholders})`,
      values
    );
    
    return new OrderProduct({ id: result.insertId, ...orderProductData });
  }

  static async createMultiple(orderProducts) {
    if (orderProducts.length === 0) return [];

    const fields = Object.keys(orderProducts[0]).join(',');
    const placeholders = orderProducts.map(() => `(${Object.keys(orderProducts[0]).map(() => '?').join(',')})`).join(',');
    const values = orderProducts.flatMap(product => Object.values(product));
    
    const [result] = await db.getPool().query(
      `INSERT INTO order_products (${fields}) VALUES ${placeholders}`,
      values
    );
    
    const createdProducts = [];
    for (let i = 0; i < orderProducts.length; i++) {
      createdProducts.push(new OrderProduct({
        id: result.insertId + i,
        ...orderProducts[i]
      }));
    }
    
    return createdProducts;
  }
}

module.exports = OrderProduct;