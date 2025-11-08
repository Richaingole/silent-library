const { getAllSeats, reserveSeat, cancelSeat } = require('../services/seatService');

const listSeats = async (req, res) => {
  try {
    const seats = await getAllSeats();
    res.json({ seats });
  } catch (error) {
    console.error('List seats error:', error.message);
    res.status(500).json({ error: 'Unable to fetch seats' });
  }
};

const reserveSeatHandler = async (req, res) => {
  const { studentId, seatId } = req.body;

  if (!studentId || !seatId) {
    return res.status(400).json({ error: 'studentId and seatId are required' });
  }

  try {
    await reserveSeat(Number(studentId), Number(seatId));
    res.json({ message: 'Seat reserved successfully' });
  } catch (error) {
    console.error('Reserve seat error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to reserve seat' });
  }
};

const cancelSeatHandler = async (req, res) => {
  const { studentId } = req.body;

  if (!studentId) {
    return res.status(400).json({ error: 'studentId is required' });
  }

  try {
    await cancelSeat(Number(studentId));
    res.json({ message: 'Seat cancelled successfully' });
  } catch (error) {
    console.error('Cancel seat error:', error.message);
    res.status(400).json({ error: error.message || 'Unable to cancel seat' });
  }
};

module.exports = {
  listSeats,
  reserveSeatHandler,
  cancelSeatHandler
};



