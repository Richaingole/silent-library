const pool = require('../db/pool');
const bcrypt = require('bcryptjs');

const comparePasswords = async (plain, hashed) => {
  // Support both hashed and plain-text seed passwords
  if (!hashed) {
    return false;
  }

  const isHash = hashed.startsWith('$2');

  if (!isHash) {
    return plain === hashed;
  }

  return bcrypt.compare(plain, hashed);
};

const findStudentByCredentials = async (email, password) => {
  if (!pool) {
    throw new Error('Database connection not initialized. Please check your .env file and ensure MySQL is running.');
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, password, seat_id FROM students WHERE email = ? LIMIT 1',
    [email]
  );

  if (!rows.length) {
    return null;
  }

  const student = rows[0];
  const isValid = await comparePasswords(password, student.password);

  if (!isValid) {
    return null;
  }

  delete student.password;
  return student;
};

const findAdminByCredentials = async (email, password) => {
  if (!pool) {
    throw new Error('Database connection not initialized. Please check your .env file and ensure MySQL is running.');
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, password FROM admins WHERE email = ? LIMIT 1',
    [email]
  );

  if (!rows.length) {
    return null;
  }

  const admin = rows[0];
  const isValid = await comparePasswords(password, admin.password);

  if (!isValid) {
    return null;
  }

  delete admin.password;
  return admin;
};

module.exports = {
  findStudentByCredentials,
  findAdminByCredentials
};

