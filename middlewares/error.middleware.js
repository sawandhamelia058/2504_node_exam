const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../exceptions/ApiError');

module.exports = (err, req, res, next) => {
  console.log('Error middleware triggered:', err.message);
  
  if (err instanceof ApiError) {
    console.log('ApiError:', err.statusCode, err.message);
    return ApiResponse.error(res, err.message, err.code, null, err.statusCode);
  }
  
  console.log('Unexpected error:', err);
  return ApiResponse.error(res, 'Internal Server Error', 'INTERNAL_ERROR', null, 500);
};