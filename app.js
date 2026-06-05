const { createServer } = require('http');
const next = require('next');

// Passenger may pass a named pipe (string) instead of a numeric port.
// Do not use parseInt() here, so that named pipes work properly.
const port = process.env.PORT || 3000;
const dev = process.env.NODE_ENV !== 'production';
const app = next({
  dev,
  hostname: process.env.HOSTNAME || 'localhost'
});
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    handle(req, res);
  }).listen(port, () => {
    console.log(`> Server listening on ${port} in ${dev ? 'development' : 'production'} mode`);
  });
}).catch((err) => {
  console.error('Error starting server:', err);
  process.exit(1);
});
