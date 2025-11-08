const express = require('express');
const {
  listBooksHandler,
  addBookHandler,
  deleteBookHandler,
  listIssuedBooksHandler,
  returnBookHandler,
  getAllIssuedBooksHandler,
  adminReturnBookHandler,
  getAvailableBooksHandler,
  issueBookHandler
} = require('../controllers/bookController');

const router = express.Router();

router.get('/list', listBooksHandler);
router.post('/add', addBookHandler);
router.post('/delete', deleteBookHandler);
router.get('/issued/:studentId', listIssuedBooksHandler);
router.post('/return', returnBookHandler);
router.get('/issued', getAllIssuedBooksHandler);
router.post('/admin-return', adminReturnBookHandler);
router.get('/available', getAvailableBooksHandler);
router.post('/issue', issueBookHandler);

module.exports = router;


