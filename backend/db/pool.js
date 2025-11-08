const mysql = require('mysql2/promise');

let pool = null;

const createPool = () => {
  if (pool) {
    return pool;
  }

  const {
    DB_HOST,
    DB_USER,
    DB_PASSWORD,
    DB_NAME
  } = process.env;

  if (!DB_HOST || !DB_USER || !DB_NAME) {
    throw new Error('Database configuration is incomplete. Please check environment variables. Make sure you have a .env file with DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME.');
  }

  pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD || '',
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  return pool;
};

// Create pool when module loads, but handle errors gracefully
try {
  pool = createPool();
} catch (error) {
  console.error('Failed to initialize database pool:', error.message);
  console.error('Please check your .env file configuration.');
}

module.exports = pool;

