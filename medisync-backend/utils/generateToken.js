const jwt = require('jsonwebtoken');

// Generate a JWT token for a user
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },           // payload — what we store in the token
    process.env.JWT_SECRET,   // secret key from .env
    { expiresIn: '30d' }      // token expires in 30 days
  );
};

module.exports = generateToken;