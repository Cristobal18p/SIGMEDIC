import { api, apiPersonal } from "./api";
import { CreateCita, CitaDetalle, SolicitudCitaWeb } from "../types/cita";

// Portal del paciente
export const solicitarCita = (cita: SolicitudCitaWeb) =>
  api<Pick<CitaDetalle, "numero_seguimiento" | "estado_cita">>("/citas/web", {
    method: "POST",
    body: cita,
  });

export const getCitaPorSeguimiento = (numero: string) =>
  api<CitaDetalle>(`/citas/seguimiento/${encodeURIComponent(numero)}`);

export const cancelarCitaPaciente = (numero: string) =>
  api(`/citas/seguimiento/${encodeURIComponent(numero)}/cancelar`, {
    method: "PUT",
  });

// Personal de la clínica
export const getCitas = () => apiPersonal<CitaDetalle[]>("/citas");

export const createCitaRecepcion = (cita: CreateCita) =>
  apiPersonal<CitaDetalle>("/citas", { method: "POST", body: cita });

export const cancelarCita = (numero: string) =>
  apiPersonal(`/citas/${encodeURIComponent(numero)}/cancelar`, {
    method: "PUT",
  });

export const confirmarCita = (
  id_cita: string,
  fecha_cita: string,
  hora_cita: string
) =>
  apiPersonal<CitaDetalle>(`/citas/${id_cita}/confirmar`, {
    method: "PUT",
    body: { fecha_cita, hora_cita },
  });

export const marcarCitaAtendida = (id_cita: string) =>
  apiPersonal<CitaDetalle>(`/citas/${id_cita}/estado`, {
    method: "PUT",
    body: { estado: "atendida" },
  });

export const obtenerCitasPorMedico = async (id_medico: string) => {
  const { citas } = await apiPersonal<{ citas: CitaDetalle[] }>(
    `/citas/medico/${id_medico}`
  );
  return citas;
};
