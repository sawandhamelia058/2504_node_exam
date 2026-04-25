const ApiResponse = require('../utils/ApiResponse');
const HTTP_STATUS = require('../constants/HttpStatus');
const ApiError = require('../exceptions/ApiError');
const OrderService = require('../services/OrderService');

const index = async (req, res, next) => {
  try {
    const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
    const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 10;

    const orders = await OrderService.getAllOrders({ page, limit });
    ApiResponse.success(res, 'Orders fetched', orders);
  } catch (error) {
    next(error);
  }
};

const show = async (req, res, next) => {
  try {
    const order = await OrderService.getOrderById(req.params.id);
    ApiResponse.success(res, 'Order fetched', order);
  } catch (error) {
    next(error);
  }
};

const store = async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Only customers can create orders', 'FORBIDDEN');
    }

    const { items, shipping_address, billing_address } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Items are required', 'VALIDATION_ERROR');
    }

    if (!shipping_address) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Shipping address is required', 'VALIDATION_ERROR');
    }

    const requiredFields = ['full_name', 'phone', 'address_line_1', 'city', 'state', 'postal_code', 'country'];
    for (const field of requiredFields) {
      if (!shipping_address[field]) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Shipping address ${field} is required`, 'VALIDATION_ERROR');
      }
    }

    const billingAddress = billing_address;

    const order = await OrderService.createOrder(req.user.id, items, shipping_address, billingAddress);
    ApiResponse.success(res, 'Order created', order, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  index,
  show,
  store,
};