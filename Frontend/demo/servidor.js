// API de la demo publicada: atiende en el navegador las mismas rutas del
// backend, sobre una base de datos propia de cada visitante.
import router from "../../Backend/src/routes/index.js";
import { errorHandler } from "../../Backend/src/middlewares/errorHandler.middleware.js";

const CLAVE_COOKIES = "sigmedic_demo_cookies";

const leerCookies = () => {
  const guardadas = JSON.parse(localStorage.getItem(CLAVE_COOKIES) || "{}");
  return Object.fromEntries(
    Object.entries(guardadas).filter(([, { expira }]) => expira > Date.now())
  );
};

const guardarCookies = (cookies) =>
  localStorage.setItem(CLAVE_COOKIES, JSON.stringify(cookies));

const crearRespuesta = () => {
  const res = {
    estado: 200,
    cuerpo: null,
    headersSent: false,
    status(codigo) {
      res.estado = codigo;
      return res;
    },
    json(datos) {
      res.cuerpo = JSON.stringify(datos);
      res.headersSent = true;
      res.alTerminar?.();
      return res;
    },
    cookie(nombre, valor, { maxAge }) {
      guardarCookies({
        ...leerCookies(),
        [nombre]: { valor, expira: Date.now() + maxAge },
      });
      return res;
    },
    clearCookie(nombre) {
      const { [nombre]: _, ...resto } = leerCookies();
      guardarCookies(resto);
      return res;
    },
  };
  return res;
};

export const atender = async (url, { method = "GET", body } = {}) => {
  const { pathname, searchParams } = new URL(url, location.origin);
  const req = {
    method,
    params: {},
    query: Object.fromEntries(searchParams),
    body: body ? JSON.parse(body) : {},
    cookies: Object.fromEntries(
      Object.entries(leerCookies()).map(([nombre, { valor }]) => [nombre, valor])
    ),
  };
  const res = crearRespuesta();
  try {
    await router.atender(req, res, pathname.replace(/^\/api/, "") || "/");
  } catch (err) {
    errorHandler(err, req, res, () => {});
  }
  return new Response(res.cuerpo, {
    status: res.estado,
    headers: { "Content-Type": "application/json" },
  });
};
