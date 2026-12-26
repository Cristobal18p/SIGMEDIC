// Sin servidor compartido no hay a quién limitar
const continuar = (req, res, next) => next();

export const limiteGlobal = continuar;
export const limiteLogin = continuar;
export const limiteConsultaPublica = continuar;
