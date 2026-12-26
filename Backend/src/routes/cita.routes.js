import express from "express";
import {
  permitirRoles,
  verifyPaciente,
  verifyToken,
} from "../middlewares/auth.middleware.js";
import { limiteConsultaPublica } from "../middlewares/limites.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createCitaSchema,
  estadoCitaSchema,
  horarioCitaSchema,
  solicitarCitaSchema,
} from "../schemas/cita.schema.js";
import { conId } from "../schemas/comun.schema.js";
import * as cita from "../controllers/cita.controller.js";

const router = express.Router();
const recepcion = permitirRoles("recepcionista", "admin");

// Portal del paciente
router.post("/web", verifyPaciente, validate(solicitarCitaSchema), cita.solicitarCita);
router.get("/seguimiento/:numero", limiteConsultaPublica, cita.ObtenerCitaPorSeguimiento);
router.put("/seguimiento/:numero/cancelar", limiteConsultaPublica, cita.cancelarCitaPaciente);

// Personal de la clínica
router.use(verifyToken);
router.get("/", permitirRoles("recepcionista", "gerente", "admin"), cita.getCitas);
router.post("/", recepcion, validate(createCitaSchema), cita.createCita);
router.get("/medico/:id", validate(conId), cita.getCitasMedico);
router.put("/:numero/cancelar", recepcion, cita.cancelarCitaRecepcion);
router.put("/:id/confirmar", recepcion, validate(horarioCitaSchema), cita.confirmarCita);
router.put("/:id/reprogramar", recepcion, validate(horarioCitaSchema), cita.reprogramarCita);
router.put("/:id/estado", permitirRoles("medico"), validate(estadoCitaSchema), cita.marcarAtendida);

export default router;
