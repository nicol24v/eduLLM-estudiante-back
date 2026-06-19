'use strict';

const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

async function resolvePreJoin(codigoAcceso, idUsuario) {
  const partida = await prisma.tbl_t_partida.findFirst({
    where: { codigo_acceso: codigoAcceso, estado: true },
  });
  if (!partida) {
    throw new AppError('Sala no encontrada', 404, 'SALA_NOT_FOUND');
  }
  if (partida.estado_partida !== 'esperando') {
    throw new AppError('La partida ya ha comenzado o finalizó', 400, 'SALA_NOT_AVAILABLE');
  }

  const prueba = await prisma.tbl_t_prueba.findUnique({
    where: { id_prueba: partida.prueba_id },
  });
  const profesorMateria = await prisma.tbl_t_profesor_materia.findUnique({
    where: { id_profesor_materia: prueba.profesor_materia_id },
  });
  const materiaId = profesorMateria.materia_id;

  const usuario = await prisma.tbl_m_usuario.findUnique({
    where: { id_usuario: idUsuario },
    select: { primer_nombre: true, apellido_paterno: true },
  });

  const estudiante = await prisma.tbl_m_estudiante.findFirst({
    where: { id_usuario: idUsuario, estado: true },
  });
  if (!estudiante) {
    throw new AppError('Perfil de estudiante no encontrado', 404, 'ESTUDIANTE_NOT_FOUND');
  }

  const matricula = await prisma.tbl_m_estudiante_materia.findFirst({
    where: {
      id_estudiante: estudiante.id_estudiante,
      id_materia: materiaId,
      estado: true,
      fecha_retiro: null,
    },
  });
  if (!matricula) {
    throw new AppError(
      'No estás matriculado en la materia de este cuestionario',
      403,
      'NOT_ENROLLED',
    );
  }

  return {
    id_estudiante_materia: matricula.id_estudiante_materia,
    nombre: usuario?.primer_nombre ?? '',
    apellido_paterno: usuario?.apellido_paterno ?? '',
  };
}

module.exports = { resolvePreJoin };
