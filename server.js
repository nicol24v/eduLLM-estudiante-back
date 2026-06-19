'use strict';

require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const logger = require('./src/config/logger');

const PORT = process.env.PORT || 8086;
const server = http.createServer(app);

server.listen(PORT, () => {
  logger.info(`Student MS running on port ${PORT}`);
});
