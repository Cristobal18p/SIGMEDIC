import * as CitaModel from "../models/cita.model.js";
import { AppError } from "../utils/errores.js";

// Portal del paciente: su identidad sale de la sesión, nunca del body
export const solicitarCita = async (req, res) => {
  res.status(201).json(await CitaModel.createCitaWeb(req.id_paciente, req.body));
};

export const ObtenerCitaPorSeguimiento = async (req, res) => {
  const cita = await CitaModel.getDetalleCitaPorSeguimiento(
    req.params.numero.toUpperCase()
  );
  if (!cita) throw new AppError(404, "Cita no encontrada.");
  res.json(cita);
};

export const cancelarCitaPaciente = async (req, res) => {
  const numero = req.params.numero.toUpperCase();
  res.json(await CitaModel.cancelarCita(numero, "paciente"));
};

// Personal de la clínica
export const createCita = async (req, res) => {
  res.status(201).json(await CitaModel.createCitaRecepcion(req.body));
};

export const getCitas = async (req, res) => {
  res.json(await CitaModel.getCitas(req.query));
};

export const cancelarCitaRecepcion = async (req, res) => {
  res.json(await CitaModel.cancelarCita(req.params.numero, "recepcion"));
};

export const confirmarCita = async (req, res) => {
  const { fecha_cita, hora_cita } = req.body;
  res.json(await CitaModel.confirmarCita(req.params.id, fecha_cita, hora_cita));
};

export const reprogramarCita = async (req, res) => {
  const { fecha_cita, hora_cita } = req.body;
  res.json(await CitaModel.reprogramarCita(req.params.id, fecha_cita, hora_cita));
};

export const marcarAtendida = async (req, res) => {
  res.json(await CitaModel.marcarAtendida(req.params.id, req.usuario.id_medico));
};

export const getCitasMedico = async (req, res) => {
  const { rol, id_medico } = req.usuario;
  if (rol === "medico" && id_medico !== req.params.id) {
    throw new AppError(403, "Solo puede consultar su propia agenda.");
  }
  res.json({ citas: await CitaModel.obtenerCitasPorMedico(req.params.id) });
};
