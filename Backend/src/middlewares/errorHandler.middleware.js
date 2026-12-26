// Errores de PostgreSQL causados por los datos enviados, no por el servidor
const ERRORES_PG = {
  23505: [409, "Ya existe un registro con esos datos."],
  23503: [409, "El registro está relacionado con otros datos o no existe."],
  23514: [400, "Alguno de los datos no es válido."],
  "22P02": [400, "Alguno de los datos no es válido."],
  22003: [400, "Alguno de los datos no es válido."],
  22008: [400, "La fecha o la hora no es válida."],
};

const RESTRICCIONES = {
  citas_medico_horario_unico: "El médico ya tiene una cita en ese horario.",
  historial_consulta_id_cita_key: "La cita ya tiene un historial registrado.",
  usuario_sistema_nombre_usuario_key: "El nombre de usuario ya está en uso.",
  pacientes_cedula_key: "Ya existe un paciente con esa cédula.",
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const [statusPg, mensajePg] = ERRORES_PG[err.code] ?? [];
  // err.status/err.expose: errores de Express, como un JSON mal formado
  const statusCode =
    err.statusCode || statusPg || (err.expose && err.status) || 500;

  if (statusCode >= 500) console.error("Error no controlado:", err);

  res.status(statusCode).json({
    message:
      statusCode >= 500
        ? "Error interno del servidor"
        : RESTRICCIONES[err.constraint] || mensajePg || err.message,
    details: err.details ?? null,
  });
};
