const pool = require('../db/pool');

const getDashboardStats = async () => {
  const [[studentRow]] = await pool.execute('SELECT COUNT(*) AS total_students FROM students');
  const [[bookRow]] = await pool.execute('SELECT COUNT(*) AS total_books FROM books');
  const [[reservedRow]] = await pool.execute('SELECT COUNT(*) AS total_reserved_seats FROM seats WHERE is_reserved = 1');
  const [[availableRow]] = await pool.execute('SELECT COUNT(*) AS total_available_seats FROM seats WHERE is_reserved = 0');

  return {
    totalStudents: studentRow.total_students,
    totalBooks: bookRow.total_books,
    totalSeatsReserved: reservedRow.total_reserved_seats,
    totalSeatsAvailable: availableRow.total_available_seats
  };
};

module.exports = {
  getDashboardStats
};



