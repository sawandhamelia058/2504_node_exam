const fs = require('fs');
const path = require('path');
const Book = require('../models/BookModel');
const BookImage = require('../models/BookImageModel');
const ApiError = require('../exceptions/ApiError');
const HTTP_STATUS = require('../constants/HttpStatus');

class BookImageService {
  constructor() {
    this.assetsDir = path.join(__dirname, '..', 'assets');
  }

  async getBookImages(bookId) {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Book not found', 'NOT_FOUND');
    }

    return await BookImage.findAllByBookId(bookId);
  }

  async createBookImage(bookId, { imageName, imageBase64, displayOrder }) {
    if (!imageName || !imageBase64) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'imageName and imageBase64 are required', 'VALIDATION_ERROR');
    }

    const book = await Book.findById(bookId);
    if (!book) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Book not found', 'NOT_FOUND');
    }

    let cleanedBase64 = imageBase64.trim();
    const dataUriMatch = cleanedBase64.match(/^data:(image\/[^;]+);base64,(.+)$/);
    // default extension
    let extension = 'png';
    if (dataUriMatch) {
      const mimeType = dataUriMatch[1];
      cleanedBase64 = dataUriMatch[2];
      extension = mimeType.split('/')[1] || 'png';
      if (extension === 'jpeg') {
        extension = 'jpg';
      }
    }

    const safeBaseName = path.basename(imageName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const parsed = path.parse(safeBaseName);
    const baseName = parsed.name;
    const finalName = `${Date.now()}-${baseName}.${extension}`;

    await fs.promises.mkdir(this.assetsDir, { recursive: true });

    await fs.promises.writeFile(
      path.join(this.assetsDir, finalName),
      Buffer.from(cleanedBase64, 'base64')
    );

    return await BookImage.create({
      bookId,
      imageName: finalName,
      displayOrder: Number(displayOrder) || 0,
    });
  }

  async deleteBookImage(bookId, imageId) {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Book not found', 'NOT_FOUND');
    }

    const deleted = await BookImage.delete(bookId, imageId);
    if (!deleted) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Image not found', 'NOT_FOUND');
    }

    return true;
  }
}

module.exports = new BookImageService();