const jwt = require('jsonwebtoken');
const ApiError = require('../exceptions/ApiError');
const HTTP_STATUS = require('../constants/HttpStatus');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Access denied. No token provided.', 'MISSING_TOKEN'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid token.', 'INVALID_TOKEN'));
  }
};

module.exports = authMiddleware;