import { env } from "../config/env.js";

const DIAS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

// Fecha y hora actuales en la zona horaria de la clínica (no la del servidor)
export const ahoraEnClinica = () => {
  const [fecha, hora] = new Date()
    .toLocaleString("sv-SE", { timeZone: env.zonaHoraria })
    .split(" ");
  return { fecha, hora: hora.slice(0, 5) };
};

export const diaDeLaSemana = (fecha) =>
  DIAS[new Date(`${fecha}T00:00:00Z`).getUTCDay()];

export const aMinutos = (hora) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};
