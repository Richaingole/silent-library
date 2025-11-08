const { findStudentByCredentials, findAdminByCredentials } = require('../services/authService');

const studentLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const student = await findStudentByCredentials(email, password);

    if (!student) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({ student });
  } catch (error) {
    console.error('Student login error:', error);
    res.status(500).json({ error: 'Unable to process login', details: error.message });
  }
};

const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const admin = await findAdminByCredentials(email, password);

    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({ admin });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Unable to process login', details: error.message });
  }
};

module.exports = {
  studentLogin,
  adminLogin
};

