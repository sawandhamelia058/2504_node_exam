const ApiResponse = require('../utils/ApiResponse');
const AuthService = require('../services/AuthService');
const HTTP_STATUS = require('../constants/HttpStatus');

const authService = new AuthService();

const signup = async (req, res, next) => {
  try {
    const user = await authService.signup(req.body);
    ApiResponse.success(res, 'Signup successful', user, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    ApiResponse.success(res, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
};