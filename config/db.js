const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuration for MySQL Connection
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'inventaris_jaringan',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

let pool = null;

try {
    pool = mysql.createPool(dbConfig);
} catch (err) {
    console.warn("⚠️ Database MySQL Pool Initialization Warning:", err.message);
}

// Helper to query with pool
async function query(sql, params = []) {
    if (!pool) {
        throw new Error("MySQL Database Connection is not initialized");
    }
    const [rows, fields] = await pool.query(sql, params);
    return rows;
}

module.exports = {
    pool,
    query
};
