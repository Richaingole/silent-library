const pool = require('../db/pool');

const getAllSeats = async () => {
  const [rows] = await pool.execute(
    `SELECT 
      s.id, 
      s.seat_number, 
      s.is_reserved, 
      s.student_id,
      st.name AS student_name,
      st.email AS student_email
     FROM seats s
     LEFT JOIN students st ON st.id = s.student_id
     ORDER BY s.seat_number`
  );
  return rows;
};

const reserveSeat = async (studentId, seatId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [students] = await connection.execute(
      'SELECT id, seat_id FROM students WHERE id = ? FOR UPDATE',
      [studentId]
    );

    if (!students.length) {
      throw new Error('Student not found');
    }

    const student = students[0];

    if (student.seat_id && student.seat_id !== seatId) {
      throw new Error('Student already has a reserved seat');
    }

    const [seats] = await connection.execute(
      'SELECT id, is_reserved FROM seats WHERE id = ? FOR UPDATE',
      [seatId]
    );

    if (!seats.length) {
      throw new Error('Seat not found');
    }

    const seat = seats[0];

    if (seat.is_reserved && student.seat_id !== seatId) {
      throw new Error('Seat is already reserved');
    }

    await connection.execute(
      'UPDATE seats SET is_reserved = 1, student_id = ? WHERE id = ?',
      [studentId, seatId]
    );

    await connection.execute(
      'UPDATE students SET seat_id = ? WHERE id = ?',
      [seatId, studentId]
    );

    await connection.commit();

    return { seatId, studentId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const cancelSeat = async (studentId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [students] = await connection.execute(
      'SELECT seat_id FROM students WHERE id = ? FOR UPDATE',
      [studentId]
    );

    if (!students.length) {
      throw new Error('Student not found');
    }

    const { seat_id: seatId } = students[0];

    if (!seatId) {
      throw new Error('Student does not have a reserved seat');
    }

    await connection.execute(
      'UPDATE seats SET is_reserved = 0, student_id = NULL WHERE id = ?',
      [seatId]
    );

    await connection.execute(
      'UPDATE students SET seat_id = NULL WHERE id = ?',
      [studentId]
    );

    await connection.commit();

    return { seatId, studentId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  getAllSeats,
  reserveSeat,
  cancelSeat
};



