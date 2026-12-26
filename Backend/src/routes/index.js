import express from "express";
import { env } from "../config/env.js";
import authRoutes from "./auth.routes.js";
import citaRoutes from "./cita.routes.js";
import disponibilidadRoutes from "./disponibilidad.routes.js";
import especialidadesRoutes from "./especialidad.routes.js";
import historialRoutes from "./historial.routes.js";
import medicoRoutes from "./medico.routes.js";
import pacienteRoutes from "./paciente.routes.js";
import usuarioRoutes from "./usuario.routes.js";

const router = express.Router();

router.get("/", (req, res) => res.json({ message: "API SIGMEDIC en funcionamiento" }));
// El frontend muestra los usuarios de prueba solo en modo demo
router.get("/config", (req, res) => res.json({ demo: env.modoDemo }));
router.use("/auth", authRoutes);
router.use("/pacientes", pacienteRoutes);
router.use("/medicos", medicoRoutes);
router.use("/citas", citaRoutes);
router.use("/usuarios", usuarioRoutes);
router.use("/especialidades", especialidadesRoutes);
router.use("/historial", historialRoutes);
router.use("/disponibilidad", disponibilidadRoutes);
router.use((req, res) => res.status(404).json({ message: "Ruta no encontrada" }));

export default router;
