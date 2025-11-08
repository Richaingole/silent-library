const {
  listBooks,
  addBook,
  deleteBook,
  getIssuedBooksByStudent,
  returnBook,
  getAllIssuedBooks,
  adminReturnBook,
  getAvailableBooks,
  issueBookToStudent
} = require('../services/bookService');

const listBooksHandler = async (req, res) => {
  try {
    const books = await listBooks();
    res.json({ books });
  } catch (error) {
    console.error('List books error:', error.message);
    res.status(500).json({ error: 'Unable to fetch books' });
  }
};

const addBookHandler = async (req, res) => {
  try {
    const book = await addBook(req.body);
    res.status(201).json({ message: 'Book added successfully', book });
  } catch (error) {
    console.error('Add book error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to add book' });
  }
};

const deleteBookHandler = async (req, res) => {
  const { bookId } = req.body;

  if (!bookId) {
    return res.status(400).json({ error: 'bookId is required' });
  }

  try {
    await deleteBook(Number(bookId));
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to delete book' });
  }
};

const listIssuedBooksHandler = async (req, res) => {
  const { studentId } = req.params;

  try {
    const issuedBooks = await getIssuedBooksByStudent(Number(studentId));
    res.json({ issuedBooks });
  } catch (error) {
    console.error('List issued books error:', error.message);
    res.status(500).json({ error: 'Unable to fetch issued books' });
  }
};

const returnBookHandler = async (req, res) => {
  const { studentId, bookId } = req.body;

  if (!studentId || !bookId) {
    return res.status(400).json({ error: 'studentId and bookId are required' });
  }

  try {
    await returnBook(Number(studentId), Number(bookId));
    res.json({ message: 'Book returned successfully' });
  } catch (error) {
    console.error('Return book error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to return book' });
  }
};

const getAllIssuedBooksHandler = async (req, res) => {
  try {
    const issuedBooks = await getAllIssuedBooks();
    res.json({ issuedBooks });
  } catch (error) {
    console.error('Get all issued books error:', error.message);
    res.status(500).json({ error: 'Unable to fetch issued books' });
  }
};

const adminReturnBookHandler = async (req, res) => {
  const { bookId } = req.body;

  if (!bookId) {
    return res.status(400).json({ error: 'bookId is required' });
  }

  try {
    await adminReturnBook(Number(bookId));
    res.json({ message: 'Book un-reserved successfully' });
  } catch (error) {
    console.error('Admin return book error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to un-reserve book' });
  }
};

const getAvailableBooksHandler = async (req, res) => {
  try {
    const books = await getAvailableBooks();
    res.json({ books });
  } catch (error) {
    console.error('Get available books error:', error.message);
    res.status(500).json({ error: 'Unable to fetch available books' });
  }
};

const issueBookHandler = async (req, res) => {
  const { studentId, bookId } = req.body;

  if (!studentId || !bookId) {
    return res.status(400).json({ error: 'studentId and bookId are required' });
  }

  try {
    await issueBookToStudent(Number(studentId), Number(bookId));
    res.json({ message: 'Book issued successfully' });
  } catch (error) {
    console.error('Issue book error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to issue book' });
  }
};

module.exports = {
  listBooksHandler,
  addBookHandler,
  deleteBookHandler,
  listIssuedBooksHandler,
  returnBookHandler,
  getAllIssuedBooksHandler,
  adminReturnBookHandler,
  getAvailableBooksHandler,
  issueBookHandler
};


