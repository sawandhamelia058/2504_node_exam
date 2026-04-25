const mysql = require('mysql2/promise');

class Database {
  constructor() {
    if (!process.env.DB_PASSWORD || !process.env.DB_NAME) {
      throw new Error('DB_PASSWORD and DB_NAME environment variables are required');
    }
    
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectionLimit: 10
    });
  }
  getPool() {
    return this.pool;
  }
}

module.exports = new Database();