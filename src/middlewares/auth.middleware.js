'use strict';

module.exports = (req, _res, next) => {
  req.userId = req.headers['x-user-id']
    ? parseInt(req.headers['x-user-id'], 10)
    : null;
  req.userRole = req.headers['x-user-role'] || null;
  req.username = req.headers['x-user-name'] || null;
  next();
};
