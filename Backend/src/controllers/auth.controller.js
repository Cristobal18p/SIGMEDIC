import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { COOKIE_PERSONAL } from "../middlewares/auth.middleware.js";
import * as AuthModel from "../models/auth.model.js";
import { AppError } from "../utils/errores.js";

const DURACION_SESION_MS = 8 * 60 * 60 * 1000;

const opcionesCookie = {
  httpOnly: true,
  secure: env.esProduccion,
  sameSite: "strict",
};

// Se compara contra este hash cuando el usuario no existe, para que el tiempo
// de respuesta no revele qué cuentas son reales.
const HASH_FICTICIO = bcrypt.hashSync("usuario-inexistente", 10);

export const loginUsuario = async (req, res) => {
  const { nombre_usuario, contrasena } = req.body;
  const encontrado = await AuthModel.getUserByUsername(nombre_usuario);
  const { password_hash = HASH_FICTICIO, ...usuario } = encontrado ?? {};

  const esValida = await bcrypt.compare(contrasena, password_hash);
  if (!encontrado || !esValida) {
    throw new AppError(401, "Credenciales inválidas");
  }
  if (usuario.estado !== "activo") {
    throw new AppError(403, "Usuario inactivo o bloqueado");
  }

  const token = jwt.sign({ id_usuario: usuario.id_usuario }, env.jwtSecret, {
    expiresIn: DURACION_SESION_MS / 1000,
  });
  res.cookie(COOKIE_PERSONAL, token, {
    ...opcionesCookie,
    maxAge: DURACION_SESION_MS,
  });
  res.json({ usuario });
};

export const logoutUsuario = (req, res) => {
  res.clearCookie(COOKIE_PERSONAL, opcionesCookie);
  res.json({ message: "Sesión cerrada correctamente" });
};
