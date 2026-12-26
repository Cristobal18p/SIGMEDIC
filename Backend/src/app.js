import "express-async-errors";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { limiteGlobal } from "./middlewares/limites.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import citaRoutes from "./routes/cita.routes.js";
import disponibilidadRoutes from "./routes/disponibilidad.routes.js";
import especialidadesRoutes from "./routes/especialidad.routes.js";
import historialRoutes from "./routes/historial.routes.js";
import medicoRoutes from "./routes/medico.routes.js";
import pacienteRoutes from "./routes/paciente.routes.js";
import usuarioRoutes from "./routes/usuario.routes.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", env.trustProxy);

// Frontend y API comparten origen (en desarrollo, mediante el proxy de Vite),
// por lo que no hace falta habilitar CORS.
app.use("/api", limiteGlobal);
app.use(express.json());
app.use(cookieParser());

app.get("/api", (req, res) => res.json({ message: "API SIGMEDIC en funcionamiento" }));
// El frontend muestra los usuarios de prueba solo en modo demo
app.get("/api/config", (req, res) => res.json({ demo: env.modoDemo }));
app.use("/api/auth", authRoutes);
app.use("/api/pacientes", pacienteRoutes);
app.use("/api/medicos", medicoRoutes);
app.use("/api/citas", citaRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/especialidades", especialidadesRoutes);
app.use("/api/historial", historialRoutes);
app.use("/api/disponibilidad", disponibilidadRoutes);
app.use("/api", (req, res) => res.status(404).json({ message: "Ruta no encontrada" }));

// Frontend compilado
const build = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../Frontend/build"
);
app.use(express.static(build));
app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));

app.use(errorHandler);

export default app;
