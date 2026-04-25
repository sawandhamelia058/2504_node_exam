const db = require('../config/db');

class User {
  constructor(attributes = {}) {
    Object.assign(this, attributes);
  }

  static async findByEmail(email) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM users WHERE email = ?', [email]
    );
    return rows.length ? new User(rows[0]) : null;
  }

  static async findById(id) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM users WHERE id = ?', [id]
    );
    return rows.length ? new User(rows[0]) : null;
  }

  static async create(userData) {
    const fields = Object.keys(userData).join(',');
    const placeholders = Object.keys(userData).map(() => '?').join(',');
    const values = Object.values(userData);
    
    const [result] = await db.getPool().query(
      `INSERT INTO users (${fields}) VALUES (${placeholders})`,
      values
    );
    
    return new User({ id: result.insertId, ...userData });
  }
}

module.exports = User;