// Sustituto mínimo de Express para el navegador: ejecuta los routers del
// backend con las funciones que estos utilizan (get, post, put, delete y use).
const compilar = (ruta) =>
  new RegExp(`^${ruta.replace(/\/$/, "").replace(/:(\w+)/g, "(?<$1>[^/]+)")}/?$`);

const ejecutar = (manejador, req, res) =>
  new Promise((resolve, reject) => {
    res.alTerminar = () => resolve(true);
    const next = (err) => (err ? reject(err) : resolve(false));
    Promise.resolve()
      .then(() => manejador(req, res, next))
      .catch(reject);
  });

export const Router = () => {
  const capas = [];

  // Devuelve true cuando algún manejador envió la respuesta
  const atender = async (req, res, ruta) => {
    for (const { metodo, prefijo, patron, manejadores } of capas) {
      let resto = ruta;
      if (metodo) {
        const coincide = metodo === req.method && patron.exec(ruta);
        if (!coincide) continue;
        req.params = Object.fromEntries(
          Object.entries(coincide.groups ?? {}).map(([clave, valor]) => [
            clave,
            decodeURIComponent(valor),
          ])
        );
      } else if (prefijo) {
        if (ruta !== prefijo && !ruta.startsWith(`${prefijo}/`)) continue;
        resto = ruta.slice(prefijo.length) || "/";
      }
      for (const manejador of manejadores) {
        const enviada = manejador.atender
          ? await manejador.atender(req, res, resto)
          : await ejecutar(manejador, req, res);
        if (enviada) return true;
      }
    }
    return false;
  };

  const router = { atender };
  for (const metodo of ["get", "post", "put", "delete"]) {
    router[metodo] = (ruta, ...manejadores) =>
      capas.push({
        metodo: metodo.toUpperCase(),
        patron: compilar(ruta),
        manejadores,
      });
  }
  router.use = (...args) => {
    const prefijo = typeof args[0] === "string" ? args.shift() : null;
    capas.push({ prefijo, manejadores: args });
  };
  return router;
};

export default { Router };
