const db = require('../config/db');

class BookImage {
  static async findAllByBookId(bookId) {
    const [rows] = await db.getPool().query(
      'SELECT id, book_id AS bookId, image_name AS imageName, display_order AS displayOrder, created_at AS createdAt FROM book_images WHERE book_id = ? ORDER BY display_order ASC, created_at ASC',
      [bookId]
    );
    return rows;
  }

  static async create({ bookId, imageName, displayOrder = 0 }) {
    const [result] = await db.getPool().query(
      'INSERT INTO book_images (book_id, image_name, display_order) VALUES (?, ?, ?)',
      [bookId, imageName, displayOrder]
    );

    return {
      id: result.insertId,
      bookId,
      imageName,
      displayOrder,
      createdAt: new Date().toISOString(),
    };
  }

  static async delete(bookId, imageId) {
    const [result] = await db.getPool().query(
      'DELETE FROM book_images WHERE id = ? AND book_id = ?',
      [imageId, bookId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = BookImage;
