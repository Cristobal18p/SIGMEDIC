import bcrypt from "bcrypt";
import * as UsuarioModel from "../models/usuario.model.js";
import { AppError } from "../utils/errores.js";

const exigir = (usuario) => {
  if (!usuario) throw new AppError(404, "Usuario no encontrado.");
  return usuario;
};

const conHash = async ({ contrasena, ...datos }) => ({
  ...datos,
  password_hash: contrasena && (await bcrypt.hash(contrasena, 10)),
});

export const getUsuarios = async (req, res) => {
  res.json(await UsuarioModel.getAllUsuarios());
};

export const getUsuario = async (req, res) => {
  res.json(exigir(await UsuarioModel.getUsuarioById(req.params.id)));
};

export const createUsuario = async (req, res) => {
  const usuario = await UsuarioModel.createUsuario(await conHash(req.body));
  res.status(201).json({ message: "Usuario creado correctamente", usuario });
};

export const updateUsuario = async (req, res) => {
  const { rol, estado } = req.body;
  // Evita que el último administrador se deje fuera a sí mismo
  if (
    req.params.id === req.usuario.id_usuario &&
    (rol !== "admin" || estado !== "activo")
  ) {
    throw new AppError(409, "No puede quitarse el rol ni desactivar su cuenta.");
  }
  const usuario = exigir(
    await UsuarioModel.updateUsuario(req.params.id, await conHash(req.body))
  );
  res.json({ message: "Usuario actualizado correctamente", usuario });
};

export const deleteUsuario = async (req, res) => {
  if (req.params.id === req.usuario.id_usuario) {
    throw new AppError(409, "No puede eliminar su propia cuenta.");
  }
  exigir(await UsuarioModel.deleteUsuario(req.params.id));
  res.json({ message: "Usuario eliminado correctamente" });
};
