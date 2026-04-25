const db = require('../config/db');

class Order {
  constructor(attributes = {}) {
    Object.assign(this, attributes);
  }

  static async findAll({ page = 1, limit = 10 } = {}) {
    const offset = (page - 1) * limit;

    const [countRows] = await db.getPool().query('SELECT COUNT(*) AS total FROM orders');
    const total = countRows[0] ? countRows[0].total : 0;

    const [rows] = await db.getPool().query(
      'SELECT * FROM orders LIMIT ? OFFSET ?',
      [limit, offset]
    );

    return {
      data: rows.map(row => new Order(row)),
      meta: {
        total,
        page,
        limit,
        totalPages: limit ? Math.ceil(total / limit) : 1,
      },
    };
  }

  static async findById(id) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM orders WHERE id = ?', [id]
    );
    return rows.length ? new Order(rows[0]) : null;
  }

  static async create(orderData) {
    const fields = Object.keys(orderData).join(',');
    const placeholders = Object.keys(orderData).map(() => '?').join(',');
    const values = Object.values(orderData);
    
    const [result] = await db.getPool().query(
      `INSERT INTO orders (${fields}) VALUES (${placeholders})`,
      values
    );
    
    return new Order({ id: result.insertId, ...orderData });
  }

  static async update(id, orderData) {
    const fields = Object.keys(orderData);
    const values = Object.values(orderData);
    const setClause = fields.map(field => `${field} = ?`).join(',');
    
    await db.getPool().query(
      `UPDATE orders SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    
    return await this.findById(id);
  }

  static async delete(id) {
    const [result] = await db.getPool().query(
      'DELETE FROM orders WHERE id = ?', [id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Order;