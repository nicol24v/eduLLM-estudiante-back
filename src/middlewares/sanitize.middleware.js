'use strict';

const globalSanitizer = (_req, _res, next) => {
  next();
};

module.exports = { globalSanitizer };
