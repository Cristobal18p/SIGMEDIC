import express from "express";
import { permitirRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { limiteConsultaPublica } from "../middlewares/limites.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  cedulaSchema,
  createPacienteSchema,
  validarPacienteSchema,
} from "../schemas/paciente.schema.js";
import {
  crearPaciente,
  validarPaciente,
  getPaciente,
  getPacientes,
} from "../controllers/paciente.controller.js";

const router = express.Router();

router.post(
  "/validar",
  limiteConsultaPublica,
  validate(validarPacienteSchema),
  validarPaciente
);

router.use(verifyToken, permitirRoles("recepcionista", "admin"));
router.get("/", getPacientes);
router.get("/:cedula", validate(cedulaSchema), getPaciente);
router.post("/", validate(createPacienteSchema), crearPaciente);

export default router;
