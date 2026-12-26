import db from "../config/db.js";

const CAMPOS_SESION = `
  u.id_usuario,
  u.nombre_usuario,
  u.nombre || ' ' || u.apellido AS nombre_completo,
  u.rol,
  u.estado,
  m.id_medico`;

export const getUserByUsername = async (nombre_usuario) => {
  const result = await db.query(
    `SELECT ${CAMPOS_SESION}, u.password_hash
     FROM usuario_sistema u
     LEFT JOIN medicos m ON m.id_usuario = u.id_usuario
     WHERE u.nombre_usuario = $1`,
    [nombre_usuario]
  );
  return result.rows[0] || null;
};

export const getUsuarioSesion = async (id_usuario) => {
  const result = await db.query(
    `SELECT ${CAMPOS_SESION}
     FROM usuario_sistema u
     LEFT JOIN medicos m ON m.id_usuario = u.id_usuario
     WHERE u.id_usuario = $1`,
    [id_usuario]
  );
  return result.rows[0] || null;
};
