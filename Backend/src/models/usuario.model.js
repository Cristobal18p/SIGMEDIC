import db from "../config/db.js";

// Nunca incluir password_hash en lo que se devuelve
const CAMPOS = `
  id_usuario, nombre_usuario, nombre, apellido,
  nombre || ' ' || apellido AS nombre_completo, rol, estado`;

export const getAllUsuarios = async () => {
  const result = await db.query(
    `SELECT ${CAMPOS} FROM usuario_sistema ORDER BY id_usuario`
  );
  return result.rows;
};

export const getUsuarioById = async (id) => {
  const result = await db.query(
    `SELECT ${CAMPOS} FROM usuario_sistema WHERE id_usuario = $1`,
    [id]
  );
  return result.rows[0] || null;
};

export const createUsuario = async (data) => {
  const result = await db.query(
    `INSERT INTO usuario_sistema
       (nombre_usuario, nombre, apellido, password_hash, rol, estado)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${CAMPOS}`,
    [
      data.nombre_usuario,
      data.nombre,
      data.apellido,
      data.password_hash,
      data.rol,
      data.estado,
    ]
  );
  return result.rows[0];
};

// password_hash es opcional: si no llega, se conserva el actual
export const updateUsuario = async (id, data) => {
  const result = await db.query(
    `UPDATE usuario_sistema
     SET nombre_usuario = $2, nombre = $3, apellido = $4, rol = $5,
         estado = $6, password_hash = COALESCE($7, password_hash)
     WHERE id_usuario = $1
     RETURNING ${CAMPOS}`,
    [
      id,
      data.nombre_usuario,
      data.nombre,
      data.apellido,
      data.rol,
      data.estado,
      data.password_hash ?? null,
    ]
  );
  return result.rows[0] || null;
};

export const deleteUsuario = async (id) => {
  const result = await db.query(
    `DELETE FROM usuario_sistema WHERE id_usuario = $1 RETURNING id_usuario`,
    [id]
  );
  return result.rows[0] || null;
};
