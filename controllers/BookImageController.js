const ApiResponse = require('../utils/ApiResponse');
const HTTP_STATUS = require('../constants/HttpStatus');
const BookImageService = require('../services/BookImageService');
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
    const images = await BookImageService.getBookImages(req.params.id);
    ApiResponse.success(res, 'Book images fetched', images);
  } catch (error) {
    next(error);
  }
};

const store = async (req, res, next) => {
  try {
    const { imageName, imageBase64, displayOrder } = req.body;

    const created = await BookImageService.createBookImage(req.params.id, {
      imageName,
      imageBase64,
      displayOrder
    });

    clearBookCache();
    ApiResponse.success(res, 'Book image uploaded', created, HTTP_STATUS.CREATED);
  } catch (error) {
    next(error);
  }
};

const destroy = async (req, res, next) => {
  try {
    await BookImageService.deleteBookImage(req.params.id, req.params.imageId);
    clearBookCache();
    ApiResponse.success(res, 'Book image deleted', null, HTTP_STATUS.NO_CONTENT);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  index,
  store,
  destroy,
};
