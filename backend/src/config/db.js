
const mysql = require('mysql2/promise');
const env = require('./env');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  host: env.DB.host,
  port: env.DB.port,
  user: env.DB.user,
  password: env.DB.password,
  database: env.DB.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool.on('connection', () => {
  logger.info('New client connected to MySQL');
});

pool.on('error', (err) => {
  logger.err('Unexpected MySQL pool error', err);
});

const query = (sql, params = []) => pool.query(sql, params);

const getClient = () => pool.getConnection();

module.exports = { pool, query, getClient };
