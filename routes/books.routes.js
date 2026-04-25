const express = require('express');
const { index, show, store, update, destroy } = require('../controllers/BookController');
const { index: imageIndex, store: imageStore, destroy: imageDestroy } = require('../controllers/BookImageController');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', index);
router.get('/:id', show);
router.post('/', store);
router.put('/:id', update);
router.delete('/:id', destroy);

router.get('/:id/images', imageIndex);
router.post('/:id/images', imageStore);
router.delete('/:id/images/:imageId', imageDestroy);

module.exports = router;