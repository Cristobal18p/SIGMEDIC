import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { getUsuarioSesion } from "../models/auth.model.js";
import { AppError } from "../utils/errores.js";

export const COOKIE_PERSONAL = "token";
export const COOKIE_PACIENTE = "token_paciente";

const leerToken = (req, cookie) => {
  const token = req.cookies[cookie];
  if (!token) throw new AppError(401, "Debe iniciar sesión.");
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new AppError(401, "La sesión no es válida o expiró.");
  }
};

// Sesión del personal. El rol y el estado se leen de la base de datos para que
// bloquear una cuenta o cambiar su rol tenga efecto inmediato.
export const verifyToken = async (req, res, next) => {
  const { id_usuario } = leerToken(req, COOKIE_PERSONAL);
  const usuario = id_usuario ? await getUsuarioSesion(id_usuario) : null;
  if (!usuario || usuario.estado !== "activo") {
    throw new AppError(401, "La sesión no es válida o expiró.");
  }
  req.usuario = usuario;
  next();
};

export const permitirRoles =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      throw new AppError(403, "No tiene permiso para realizar esta acción.");
    }
    next();
  };

// Sesión breve del portal: se obtiene validando cédula y fecha de nacimiento.
export const verifyPaciente = (req, res, next) => {
  const { id_paciente } = leerToken(req, COOKIE_PACIENTE);
  if (!id_paciente) throw new AppError(401, "Valide su identidad.");
  req.id_paciente = id_paciente;
  next();
};
