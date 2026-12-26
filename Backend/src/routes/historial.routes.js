import express from "express";
import { permitirRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { conId } from "../schemas/comun.schema.js";
import {
  createHistorialSchema,
  updateHistorialSchema,
} from "../schemas/historial.schema.js";
import {
  getHistoriales,
  getHistorial,
  createHistorial,
  updateHistorial,
} from "../controllers/historial.controller.js";

// Datos clínicos: solo el médico tratante. No hay borrado a propósito.
const router = express.Router();
router.use(verifyToken, permitirRoles("medico"));

router.get("/", getHistoriales);
router.get("/:id", validate(conId), getHistorial);
router.post("/", validate(createHistorialSchema), createHistorial);
router.put("/:id", validate(updateHistorialSchema), updateHistorial);

export default router;
