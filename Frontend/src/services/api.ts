import type { atender } from "../../demo/servidor.js";

export const EVENTO_SESION_EXPIRADA = "sesion-expirada";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

// La demo publicada no tiene servidor: la API se ejecuta en el navegador.
const enviar: typeof atender =
  import.meta.env.MODE === "demo"
    ? async (...args) =>
        (await import("../../demo/servidor.js")).atender(...args)
    : (...args) => fetch(...args);

// Único punto de acceso a la API. Usa rutas relativas: en producción el backend
// sirve el frontend y en desarrollo Vite redirige /api (ver vite.config.ts).
export async function api<T>(
  ruta: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await enviar(`/api${ruta}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const datos = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      res.status,
      datos.message || "No se pudo conectar con el servidor"
    );
  }
  return datos as T;
}

// Para las vistas del personal: si la sesión caducó, avisa a App para que
// vuelva a la pantalla de ingreso.
export async function apiPersonal<T>(
  ...args: Parameters<typeof api>
): Promise<T> {
  try {
    return await api<T>(...args);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }
    throw error;
  }
}

export const mensajeDeError = (error: unknown, alternativo: string) =>
  error instanceof ApiError ? error.message : alternativo;
