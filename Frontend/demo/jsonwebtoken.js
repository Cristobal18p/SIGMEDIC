// En la demo la sesión no sale del navegador del visitante ni protege datos
// reales, así que el token no va firmado.
export default {
  sign: (datos, _secreto, { expiresIn }) =>
    btoa(JSON.stringify({ ...datos, exp: Date.now() + expiresIn * 1000 })),
  verify: (token) => {
    const datos = JSON.parse(atob(token));
    if (datos.exp < Date.now()) throw new Error("Token expirado");
    return datos;
  },
};
