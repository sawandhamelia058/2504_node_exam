const db = require('../config/db');

class Book {
  constructor(attributes = {}) {
    Object.assign(this, attributes);
  }

  static async findAll({ page = 1, limit = 10 } = {}) {
    const offset = (page - 1) * limit;

    const [countRows] = await db.getPool().query('SELECT COUNT(*) AS total FROM books');
    const total = countRows[0] ? countRows[0].total : 0;

    const [rows] = await db.getPool().query(
      'SELECT * FROM books LIMIT ? OFFSET ?',
      [limit, offset]
    );

    return {
      data: rows.map(row => new Book(row)),
      meta: {
        total,
        page,
        limit,
        totalPages: limit ? Math.ceil(total / limit) : 1,
      },
    };
  }

  static async findByTitle(title) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM books WHERE title = ?', [title]
    );
    return rows.length ? new Book(rows[0]) : null;
  }

  static async findById(id) {
    const [rows] = await db.getPool().query(
      'SELECT * FROM books WHERE id = ?', [id]
    );
    return rows.length ? new Book(rows[0]) : null;
  }

  static async create(bookData) {
    const fields = Object.keys(bookData).join(',');
    const placeholders = Object.keys(bookData).map(() => '?').join(',');
    const values = Object.values(bookData);
    
    const [result] = await db.getPool().query(
      `INSERT INTO books (${fields}) VALUES (${placeholders})`,
      values
    );
    
    return new Book({ id: result.insertId, ...bookData });
  }

  static async update(id, bookData) {
    const fields = Object.keys(bookData);
    const values = Object.values(bookData);
    const setClause = fields.map(field => `${field} = ?`).join(',');
    
    await db.getPool().query(
      `UPDATE books SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    
    return await this.findById(id);
  }

  static async delete(id) {
    const [result] = await db.getPool().query(
      'DELETE FROM books WHERE id = ?', [id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Book;