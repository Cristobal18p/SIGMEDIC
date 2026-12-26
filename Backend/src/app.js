import "express-async-errors";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { limiteGlobal } from "./middlewares/limites.middleware.js";
import rutasApi from "./routes/index.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", env.trustProxy);

// Frontend y API comparten origen (en desarrollo, mediante el proxy de Vite),
// por lo que no hace falta habilitar CORS.
app.use("/api", limiteGlobal);
app.use(express.json());
app.use(cookieParser());

app.use("/api", rutasApi);

// Frontend compilado
const build = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../Frontend/build"
);
app.use(express.static(build));
app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));

app.use(errorHandler);

export default app;
