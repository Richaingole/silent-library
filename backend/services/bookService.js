const pool = require('../db/pool');

const listBooks = async () => {
  const [rows] = await pool.execute(
    `SELECT 
      b.id, 
      b.title, 
      b.author, 
      b.is_issued, 
      b.issued_to,
      s.name AS student_name,
      s.email AS student_email
     FROM books b
     LEFT JOIN students s ON s.id = b.issued_to
     ORDER BY b.title`
  );
  return rows;
};

const addBook = async ({ title, author }) => {
  if (!title || !author) {
    throw new Error('Title and author are required');
  }

  const [result] = await pool.execute(
    'INSERT INTO books (title, author, is_issued, issued_to) VALUES (?, ?, 0, NULL)',
    [title, author]
  );

  return { id: result.insertId, title, author };
};

const deleteBook = async (bookId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [books] = await connection.execute(
      'SELECT id, is_issued FROM books WHERE id = ? FOR UPDATE',
      [bookId]
    );

    if (!books.length) {
      throw new Error('Book not found');
    }

    if (books[0].is_issued) {
      throw new Error('Cannot delete a book that is currently issued');
    }

    await connection.execute('DELETE FROM books WHERE id = ?', [bookId]);

    await connection.commit();

    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const getIssuedBooksByStudent = async (studentId) => {
  const [rows] = await pool.execute(
    `SELECT ib.id, b.id AS book_id, b.title, b.author, ib.issue_date, ib.return_date
     FROM issued_books ib
     INNER JOIN books b ON b.id = ib.book_id
     WHERE ib.student_id = ? AND ib.return_date IS NULL
     ORDER BY ib.issue_date DESC`,
    [studentId]
  );

  return rows;
};

const returnBook = async (studentId, bookId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [issued] = await connection.execute(
      `SELECT id FROM issued_books
       WHERE student_id = ? AND book_id = ? AND return_date IS NULL
       FOR UPDATE`,
      [studentId, bookId]
    );

    if (!issued.length) {
      throw new Error('Issued record not found');
    }

    await connection.execute(
      'UPDATE issued_books SET return_date = NOW() WHERE id = ?',
      [issued[0].id]
    );

    await connection.execute(
      'UPDATE books SET is_issued = 0, issued_to = NULL WHERE id = ?',
      [bookId]
    );

    await connection.commit();

    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const getAllIssuedBooks = async () => {
  const [rows] = await pool.execute(
    `SELECT 
      ib.id AS issue_id,
      ib.student_id,
      s.name AS student_name,
      s.email AS student_email,
      b.id AS book_id,
      b.title AS book_title,
      b.author AS book_author,
      ib.issue_date,
      ib.return_date
     FROM issued_books ib
     INNER JOIN books b ON b.id = ib.book_id
     INNER JOIN students s ON s.id = ib.student_id
     WHERE ib.return_date IS NULL
     ORDER BY ib.issue_date DESC`
  );

  return rows;
};

const adminReturnBook = async (bookId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [issued] = await connection.execute(
      `SELECT id, student_id FROM issued_books
       WHERE book_id = ? AND return_date IS NULL
       FOR UPDATE`,
      [bookId]
    );

    if (!issued.length) {
      throw new Error('No active issue found for this book');
    }

    const studentId = issued[0].student_id;

    await connection.execute(
      'UPDATE issued_books SET return_date = NOW() WHERE id = ?',
      [issued[0].id]
    );

    await connection.execute(
      'UPDATE books SET is_issued = 0, issued_to = NULL WHERE id = ?',
      [bookId]
    );

    await connection.commit();

    return { studentId, bookId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const getAvailableBooks = async () => {
  const [rows] = await pool.execute(
    'SELECT id, title, author FROM books WHERE is_issued = 0 ORDER BY title'
  );
  return rows;
};

const issueBookToStudent = async (studentId, bookId) => {
  const connection = await pool.getConnection();
  const MAX_BOOKS = 5;

  try {
    await connection.beginTransaction();

    // Check how many books the student currently has issued
    const [currentIssued] = await connection.execute(
      `SELECT COUNT(*) AS count FROM issued_books 
       WHERE student_id = ? AND return_date IS NULL`,
      [studentId]
    );

    if (currentIssued[0].count >= MAX_BOOKS) {
      throw new Error(`You have reached the maximum limit of ${MAX_BOOKS} books. Please return a book first.`);
    }

    // Check if book is available
    const [books] = await connection.execute(
      'SELECT id, is_issued FROM books WHERE id = ? FOR UPDATE',
      [bookId]
    );

    if (!books.length) {
      throw new Error('Book not found');
    }

    if (books[0].is_issued) {
      throw new Error('This book is already issued to another student');
    }

    // Issue the book
    await connection.execute(
      'INSERT INTO issued_books (student_id, book_id, issue_date) VALUES (?, ?, NOW())',
      [studentId, bookId]
    );

    await connection.execute(
      'UPDATE books SET is_issued = 1, issued_to = ? WHERE id = ?',
      [studentId, bookId]
    );

    await connection.commit();

    return { studentId, bookId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  listBooks,
  addBook,
  deleteBook,
  getIssuedBooksByStudent,
  returnBook,
  getAllIssuedBooks,
  adminReturnBook,
  getAvailableBooks,
  issueBookToStudent
};


