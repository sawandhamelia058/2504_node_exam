require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

console.log('Starting server...');
console.log('Environment:', process.env.NODE_ENV || 'development');
console.log('Port:', PORT);

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Server started !');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});