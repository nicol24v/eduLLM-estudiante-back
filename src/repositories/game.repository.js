'use strict';

const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../config/logger');

async function resolvePreJoin(codigoAcceso, idUsuario) {
  console.log('[resolvePreJoin] ENTER - codigoAcceso:', codigoAcceso, 'idUsuario:', idUsuario);
  logger.info('resolvePreJoin enter', { codigoAcceso, idUsuario });

  console.log('[resolvePreJoin] Querying tbl_t_partida...');
  const partida = await prisma.tbl_t_partida.findFirst({
    where: { codigo_acceso: codigoAcceso, estado: true },
  });
  console.log('[resolvePreJoin] partida result:', partida ? JSON.stringify({ id: partida.id_partida, estado: partida.estado_partida }) : 'null');
  if (!partida) {
    console.log('[resolvePreJoin] FAIL: sala no encontrada');
    throw new AppError('Sala no encontrada', 404, 'SALA_NOT_FOUND');
  }
  if (partida.estado_partida !== 'esperando') {
    console.log('[resolvePreJoin] FAIL: sala no disponible, estado:', partida.estado_partida);
    throw new AppError('La partida ya ha comenzado o finalizó', 400, 'SALA_NOT_AVAILABLE');
  }

  console.log('[resolvePreJoin] Querying tbl_t_prueba, id:', partida.prueba_id);
  const prueba = await prisma.tbl_t_prueba.findUnique({
    where: { id_prueba: partida.prueba_id },
  });
  console.log('[resolvePreJoin] prueba result:', prueba ? 'found' : 'null');

  console.log('[resolvePreJoin] Querying tbl_t_profesor_materia, id:', prueba?.profesor_materia_id);
  const profesorMateria = await prisma.tbl_t_profesor_materia.findUnique({
    where: { id_profesor_materia: prueba.profesor_materia_id },
  });
  console.log('[resolvePreJoin] profesorMateria result:', profesorMateria ? 'found, materia_id:' + profesorMateria.materia_id : 'null');
  const materiaId = profesorMateria.materia_id;

  console.log('[resolvePreJoin] Querying tbl_m_usuario, id:', idUsuario);
  const usuario = await prisma.tbl_m_usuario.findUnique({
    where: { id_usuario: idUsuario },
    select: { primer_nombre: true, apellido_paterno: true },
  });
  console.log('[resolvePreJoin] usuario result:', usuario ? JSON.stringify(usuario) : 'null');

  console.log('[resolvePreJoin] Querying tbl_m_estudiante by id_usuario:', idUsuario);
  const estudiante = await prisma.tbl_m_estudiante.findFirst({
    where: { id_usuario: idUsuario, estado: true },
  });
  console.log('[resolvePreJoin] estudiante result:', estudiante ? 'found id:' + estudiante.id_estudiante : 'null');
  if (!estudiante) {
    console.log('[resolvePreJoin] FAIL: perfil estudiante no encontrado');
    throw new AppError('Perfil de estudiante no encontrado', 404, 'ESTUDIANTE_NOT_FOUND');
  }

  console.log('[resolvePreJoin] Querying tbl_m_estudiante_materia, estudiante:', estudiante.id_estudiante, 'materia:', materiaId);
  const matricula = await prisma.tbl_m_estudiante_materia.findFirst({
    where: {
      id_estudiante: estudiante.id_estudiante,
      id_materia: materiaId,
      estado: true,
      fecha_retiro: null,
    },
  });
  console.log('[resolvePreJoin] matricula result:', matricula ? JSON.stringify({ id: matricula.id_estudiante_materia }) : 'null');
  if (!matricula) {
    console.log('[resolvePreJoin] FAIL: no matriculado');
    throw new AppError(
      'No estás matriculado en la materia de este cuestionario',
      403,
      'NOT_ENROLLED',
    );
  }

  console.log('[resolvePreJoin] SUCCESS');
  return {
    id_estudiante_materia: matricula.id_estudiante_materia,
    nombre: usuario?.primer_nombre ?? '',
    apellido_paterno: usuario?.apellido_paterno ?? '',
  };
}

async function findParametroByClave(clave) {
  const param = await prisma.tbl_m_parametro.findUnique({
    where: { clave },
    select: { valor: true },
  });
  return param?.valor ?? null;
}

module.exports = { resolvePreJoin, findParametroByClave };
