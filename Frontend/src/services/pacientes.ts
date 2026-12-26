import { api, apiPersonal } from "./api";
import {
  CreatePaciente,
  Paciente,
  PacientePortal,
  ValidarIdentidad,
} from "../types/paciente";

// Portal: identifica al paciente y abre una sesión breve para solicitar citas
export const validarPaciente = async (data: ValidarIdentidad) => {
  const { paciente } = await api<{ paciente: PacientePortal }>(
    "/pacientes/validar",
    { method: "POST", body: data }
  );
  return paciente;
};

export const getPacientes = () => apiPersonal<Paciente[]>("/pacientes");

export const crearPaciente = (data: CreatePaciente) =>
  apiPersonal<Paciente>("/pacientes", { method: "POST", body: data });
