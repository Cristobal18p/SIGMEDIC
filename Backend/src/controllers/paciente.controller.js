import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { COOKIE_PACIENTE } from "../middlewares/auth.middleware.js";
import * as PacienteModel from "../models/paciente.model.js";
import { AppError } from "../utils/errores.js";

const DURACION_PORTAL_MS = 30 * 60 * 1000;

export const crearPaciente = async (req, res) => {
  res.status(201).json(await PacienteModel.crearPaciente(req.body));
};

// Identifica al paciente en el portal y abre una sesión breve para pedir citas
export const validarPaciente = async (req, res) => {
  const { cedula, fecha_nacimiento } = req.body;
  const paciente = await PacienteModel.validarPaciente(cedula, fecha_nacimiento);
  if (!paciente) {
    throw new AppError(401, "Los datos no coinciden con ningún paciente.");
  }

  const token = jwt.sign({ id_paciente: paciente.id_paciente }, env.jwtSecret, {
    expiresIn: DURACION_PORTAL_MS / 1000,
  });
  res.cookie(COOKIE_PACIENTE, token, {
    httpOnly: true,
    secure: env.esProduccion,
    sameSite: "strict",
    maxAge: DURACION_PORTAL_MS,
  });
  res.json({
    paciente: {
      nombre: paciente.nombre,
      apellido: paciente.apellido,
      cedula: paciente.cedula,
    },
  });
};

export const getPacientes = async (req, res) => {
  res.json(await PacienteModel.getPacientes());
};

export const getPaciente = async (req, res) => {
  const paciente = await PacienteModel.getPacientePorCedula(req.params.cedula);
  if (!paciente) throw new AppError(404, "Paciente no encontrado.");
  res.json({ existe: true, paciente });
};
