const express = require('express');
const path = require('path');
const authRoutes = require('./routes/auth.routes');
const bookRoutes = require('./routes/books.routes');
const orderRoutes = require('./routes/orders.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();
app.use(express.json({ limit: '1mb' }));

// Serve static files from assets directory
app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/orders', orderRoutes);
app.use(errorMiddleware);

module.exports = app;