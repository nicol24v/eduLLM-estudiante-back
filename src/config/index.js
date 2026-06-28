'use strict';
require('dotenv').config();

module.exports = {
  port: process.env.PORT || 8086,
  env: process.env.NODE_ENV || 'development',
};
