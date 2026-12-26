import { apiPersonal } from "./api";
import { HistorialConsulta } from "../types/cita";

export const getHistoriales = () =>
  apiPersonal<HistorialConsulta[]>("/historial");

export const crearHistorial = (payload: HistorialConsulta) =>
  apiPersonal<HistorialConsulta>("/historial", {
    method: "POST",
    body: payload,
  });

export const actualizarHistorial = (
  id_consulta: string,
  payload: Partial<HistorialConsulta>
) =>
  apiPersonal<HistorialConsulta>(`/historial/${id_consulta}`, {
    method: "PUT",
    body: payload,
  });
