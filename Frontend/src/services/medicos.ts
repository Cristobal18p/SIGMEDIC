import { api, apiPersonal } from "./api";
import {
  DatosMedico,
  DisponibilidadMedico,
  Especialidad,
  Medico,
  MedicoDetalle,
} from "../types/medico";

// Públicos: también los usa el portal del paciente
export const getEspecialidades = () => api<Especialidad[]>("/especialidades");
export const getMedicos = () => api<Medico[]>("/medicos");

export const getMedicosDetalle = () =>
  apiPersonal<MedicoDetalle[]>("/medicos/detalle");

export const getDisponibilidadMedico = (id_medico: string) =>
  apiPersonal<DisponibilidadMedico[]>(`/medicos/${id_medico}/disponibilidad`);

export const createMedico = (data: DatosMedico & { id_usuario: string }) =>
  apiPersonal<Medico>("/medicos", { method: "POST", body: data });

export const updateMedico = (id_medico: string, data: DatosMedico) =>
  apiPersonal<Medico>(`/medicos/${id_medico}`, { method: "PUT", body: data });
