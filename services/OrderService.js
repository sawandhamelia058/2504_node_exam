const Order = require('../models/OrderModel');
const OrderProduct = require('../models/OrderProductModel');
const OrderAddress = require('../models/OrderAddressModel');
const Book = require('../models/BookModel');
const ApiError = require('../exceptions/ApiError');
const HTTP_STATUS = require('../constants/HttpStatus');

class OrderService {

  async getAllOrders({ page = 1, limit = 10 } = {}) {
    const result = await Order.findAll({ page, limit });
    
    for (const order of result.data) {
      order.addresses = await OrderAddress.findByOrderId(order.id);
    }
    
    return result;
  }

  async getOrderById(id) {
    const order = await Order.findById(id);
    if (!order) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found', 'NOT_FOUND');
    }
    
    const products = await OrderProduct.findByOrderId(id);
    const addresses = await OrderAddress.findByOrderId(id);
    
    order.products = products;
    order.addresses = addresses;
    
    return order;
  }

  async createOrder(userId, items, shippingAddress, billingAddress) {
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Items are required', 'VALIDATION_ERROR');
    }

    let totalPrice = 0;
    const orderProducts = [];

    // Check all items first
    for (const item of items) {
      const { book_id, quantity } = item;

      if (!book_id || !quantity || quantity <= 0) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Each item must have book_id and positive quantity', 'VALIDATION_ERROR');
      }

      const book = await Book.findById(book_id);
      if (!book || book.is_deleted) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Book with ID ${book_id} not found or deleted`, 'BOOK_NOT_AVAILABLE');
      }

      if (book.stock_quantity < quantity) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Insufficient stock for book: ${book.title}`, 'INSUFFICIENT_STOCK');
      }

      const unitPrice = parseFloat(book.price);
      const lineTotal = unitPrice * quantity;
      totalPrice += lineTotal;

      orderProducts.push({
        book_id,
        book_title: book.title,
        book_author: book.author,
        unit_price: unitPrice,
        quantity,
        line_total: lineTotal
      });
    }

    // All checks passed, now create order
    const order = await Order.create({
      user_id: userId,
      status: 'pending',
      total_price: totalPrice
    });

    // Create addresses
    const addressesData = [];

    // Shipping address
    const shippingAddr = {
      order_id: order.id,
      type: 'shipping',
      address: `${shippingAddress.full_name}, ${shippingAddress.phone}, ${shippingAddress.address_line_1}${shippingAddress.address_line_2 ? ', ' + shippingAddress.address_line_2 : ''}`,
      city: shippingAddress.city,
      state: shippingAddress.state,
      postal_code: shippingAddress.postal_code,
      country: shippingAddress.country
    };
    addressesData.push(shippingAddr);

    // Billing address
    const billingAddr = billingAddress ? {
      order_id: order.id,
      type: 'billing',
      address: `${billingAddress.full_name}, ${billingAddress.phone}, ${billingAddress.address_line_1}${billingAddress.address_line_2 ? ', ' + billingAddress.address_line_2 : ''}`,
      city: billingAddress.city,
      state: billingAddress.state,
      postal_code: billingAddress.postal_code,
      country: billingAddress.country
    } : { ...shippingAddr, type: 'billing' };
    addressesData.push(billingAddr);

    const createdAddresses = await OrderAddress.createMultiple(addressesData);

    // Create products
    const productsData = orderProducts.map(p => ({ ...p, order_id: order.id }));
    const createdProducts = await OrderProduct.createMultiple(productsData);

    // Decrement stock
    for (const product of orderProducts) {
      const book = await Book.findById(product.book_id);
      await Book.update(product.book_id, {
        stock_quantity: book.stock_quantity - product.quantity
      });
    }

    order.products = createdProducts;
    order.addresses = createdAddresses;
    return order;
  }

  async updateOrderStatus(id, status) {
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered'];
    if (!validStatuses.includes(status)) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid status', 'VALIDATION_ERROR');
    }

    const order = await Order.findById(id);
    if (!order) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found', 'NOT_FOUND');
    }

    return await Order.update(id, { status });
  }
}

module.exports = new OrderService();