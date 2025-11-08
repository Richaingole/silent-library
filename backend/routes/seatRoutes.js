const express = require('express');
const {
  listSeats,
  reserveSeatHandler,
  cancelSeatHandler
} = require('../controllers/seatController');

const router = express.Router();

router.get('/', listSeats);
router.post('/reserve', reserveSeatHandler);
router.post('/cancel', cancelSeatHandler);

module.exports = router;



