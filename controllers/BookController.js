const ApiResponse = require('../utils/ApiResponse');
const HTTP_STATUS = require('../constants/HttpStatus');
const BookService = require('../services/BookService');
const flatCache = require('flat-cache');

// Load or create a cache file named 'books'
const bookCache = flatCache.create('books');

const clearBookCache = () => {
  const allKeys = Object.keys(bookCache.all());
  allKeys.forEach(key => {
    if (key.startsWith('books_')) {
      bookCache.removeKey(key);
    }
  });
  bookCache.save();
};

const index = async (req, res, next) => {
  try {
    const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
    const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 10;

    const cacheKey = `books_${page}_${limit}`;
    let books = bookCache.getKey(cacheKey);

    if (!books) {
      books = await BookService.getAllBooks({ page, limit });
      bookCache.setKey(cacheKey, books);
      bookCache.save();
    }

    ApiResponse.success(res, 'Books fetched', books);
  } catch (error) {
    next(error);
  }
};

const show = async (req, res, next) => {
  try {
    const book = await BookService.getBookById(req.params.id);
    ApiResponse.success(res, 'Book fetched ', book);
  } catch (error) {
    next(error);
  }
};

const store = async (req, res, next) => {
  try {
    const book = await BookService.createBook(req.body);
    clearBookCache();
    ApiResponse.success(res, 'Book created ', book, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await BookService.updateBook(req.params.id, req.body);
    clearBookCache();
    ApiResponse.success(res, 'Book updated ', updated);
  } catch (error) {
    next(error);
  }
};

const destroy = async (req, res, next) => {
  try {
    await BookService.deleteBook(req.params.id);
    clearBookCache();
    ApiResponse.success(res, 'Book deleted ', null, HTTP_STATUS.NO_CONTENT);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  index,
  show,
  store,
  update,
  destroy,
};