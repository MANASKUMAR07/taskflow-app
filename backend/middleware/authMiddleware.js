/**
 * 🛡️ authMiddleware.js - Protects Private Routes
 * 
 * Concept:
 * When a user logs in, the backend sends back a signed JSON Web Token (JWT).
 * For any protected request, the frontend sends this token in the header:
 * Authorization: Bearer <token>
 * 
 * This middleware verifies the token and attaches the decoded user payload
 * to req.user. If invalid or missing, it blocks the request with a 401 Unauthorized status.
 */

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // 1. Check if Authorization header exists
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authentication token provided.'
      });
    }

    // 2. Extract the token string after "Bearer "
    const token = authHeader.split(' ')[1];

    // 3. Verify the token using secret key
    const secret = process.env.JWT_SECRET || 'fallback_secret_key';
    const decoded = jwt.verify(token, secret);

    // 4. Attach decoded user data (e.g. { userId, email }) to request
    req.user = decoded;

    // 5. Proceed to the actual route handler!
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.'
    });
  }
};

module.exports = authMiddleware;
