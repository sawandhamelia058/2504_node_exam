const express = require('express');
const { index, show, store } = require('../controllers/OrderController');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', index);
router.get('/:id', show);
router.post('/', store);

module.exports = router;