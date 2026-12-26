import { apiPersonal } from "./api";
import { Disponibilidad, CrearDisponibilidad } from "../types/disponibilidad";

export const getDisponibilidad = () =>
  apiPersonal<Disponibilidad[]>("/disponibilidad");

export const createDisponibilidad = (datos: CrearDisponibilidad) =>
  apiPersonal<Disponibilidad>("/disponibilidad", {
    method: "POST",
    body: datos,
  });

export const deleteDisponibilidad = (id: string) =>
  apiPersonal(`/disponibilidad/${id}`, { method: "DELETE" });
