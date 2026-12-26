import { api, apiPersonal } from "./api";
import { LoginResponse } from "../types/login";
import { Usuario, CrearUsuario, ActualizarUsuario } from "../types/usuario";

export const loginUsuario = (nombre_usuario: string, contrasena: string) =>
  api<LoginResponse>("/auth/login", {
    method: "POST",
    body: { nombre_usuario, contrasena },
  });

export const logoutUsuario = () => api("/auth/logout", { method: "POST" });

export const getUsuarios = () => apiPersonal<Usuario[]>("/usuarios");

export const createUsuario = async (data: CrearUsuario) => {
  const { usuario } = await apiPersonal<{ usuario: Usuario }>("/usuarios", {
    method: "POST",
    body: data,
  });
  return usuario;
};

export const updateUsuario = async (
  id_usuario: string,
  data: ActualizarUsuario
) => {
  const { usuario } = await apiPersonal<{ usuario: Usuario }>(
    `/usuarios/${id_usuario}`,
    { method: "PUT", body: data }
  );
  return usuario;
};
