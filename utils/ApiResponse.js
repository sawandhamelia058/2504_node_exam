class ApiResponse {
  static success(res, message, data = null, statusCode = 200) {
    if (statusCode === 204) {
      return res.status(statusCode).send();
    }
    return res.status(statusCode).json({ success: true, message, data });
  }
  static error(res, message, code = 'INTERNAL_ERROR', errors = null, statusCode = 400) {
    return res.status(statusCode).json({ 
      success: false, 
      error: { 
        code, 
        message 
      } 
    });
  }
}
module.exports = ApiResponse;