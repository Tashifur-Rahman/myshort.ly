const dotenv = require('dotenv');
dotenv.config();
const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME || 'url_shortener',
    // Cloud databases need a secure (SSL) connection. Your local MySQL does not.
    ssl: process.env.DB_SSL === 'true'
        ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
        : undefined,
    waitForConnections: true,
    connectionLimit: 5,
    enableKeepAlive: true
});

module.exports = db;