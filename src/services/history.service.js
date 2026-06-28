'use strict';

const historyRepository = require('../repositories/history.repository');

const historyService = {
  getList: (idUsuario, idMateria) => historyRepository.findListByUsuario(idUsuario, idMateria),
  getDetail: (id, idUsuario) => historyRepository.findDetailById(id, idUsuario),
  getStats: (idUsuario) => historyRepository.findStatsByUsuario(idUsuario),
};

module.exports = historyService;
