const Book = require('../models/BookModel');
const BookImage = require('../models/BookImageModel');
const ApiError = require('../exceptions/ApiError');
const HTTP_STATUS = require('../constants/HttpStatus');

class BookService {

  _constructImageUrl(imageName) {
    const baseUrl = process.env.BOOK_IMAGE_BASE_URL;
    return baseUrl ? `${baseUrl}/${imageName}` : imageName;
  }

  async getAllBooks({ page = 1, limit = 10 } = {}) {
    const booksResult = await Book.findAll({ page, limit });

    const booksWithImages = await Promise.all(
      booksResult.data.map(async (book) => {
        const images = await BookImage.findAllByBookId(book.id);
        const imagesWithUrls = images.map(image => ({
          ...image,
          url: this._constructImageUrl(image.imageName)
        }));
        return {
          ...book,
          images: imagesWithUrls
        };
      })
    );

    return {
      ...booksResult,
      data: booksWithImages
    };
  }

  async getBookById(id) {
    const book = await Book.findById(id);
    if (!book) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Book not found', 'NOT_FOUND');
    }

    // Fetch images for the book
    const images = await BookImage.findAllByBookId(id);
    const imagesWithUrls = images.map(image => ({
      ...image,
      url: this._constructImageUrl(image.imageName)
    }));

    return {
      ...book,
      images: imagesWithUrls
    };
  }

  async createBook(bookData) {
    const { title, price } = bookData;

    if (!title || price === undefined) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Title and price are required', 'VALIDATION_ERROR');
    }

    const existing = await Book.findByTitle(title);
    if (existing) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'Book already exists', 'ALREADY_EXISTS');
    }

    return await Book.create(bookData);
  }

  async updateBook(id, bookData) {
    const book = await Book.findById(id);
    if (!book) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Book not found', 'NOT_FOUND');
    }

    return await Book.update(id, bookData);
  }

  async deleteBook(id) {
    const book = await Book.findById(id);
    if (!book) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Book not found', 'NOT_FOUND');
    }

    const deleted = await Book.delete(id);
    if (!deleted) {
      throw new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Failed to delete book', 'INTERNAL_ERROR');
    }

    return true;
  }
}

module.exports = new BookService();