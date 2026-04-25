const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');
const ApiError = require('../exceptions/ApiError');
const HTTP_STATUS = require('../constants/HttpStatus');

class AuthService {

  async signup(data) {
    if (!data || !data.email || !data.password) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Email and password are required', 'VALIDATION_ERROR');
    }
    
    const existing = await User.findByEmail(data.email);
    if (existing) throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already exists', 'ALREADY_EXISTS');

    let role = 'customer';
    if (data.adminToken) {
      const adminToken = process.env.ADMIN_TOKEN || 'admin_secret_123';
      if (data.adminToken === adminToken) {
        role = 'admin';
      } else {
        throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Invalid admin token', 'INVALID_TOKEN');
      }
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const userData = { email: data.email, name: data.name, password: hashed, role };
    
    const user = await User.create(userData);
    
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  async login(data) {
    if (!data || !data.email || !data.password) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Email and password are required', 'VALIDATION_ERROR');
    }
    
    const user = await User.findByEmail(data.email);
    if (!user) throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials', 'INVALID_CREDENTIALS');

    const match = await bcrypt.compare(data.password, user.password);
    if (!match) throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials', 'INVALID_CREDENTIALS');

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return { token, user: { id: user.id, email: user.email, role: user.role } };
  }
}

module.exports = AuthService;