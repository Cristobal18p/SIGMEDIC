// "YYYY-MM-DD" en hora local. toISOString() usa UTC y puede cambiar el día.
export const aFechaISO = (fecha: Date) => fecha.toLocaleDateString("sv-SE");
