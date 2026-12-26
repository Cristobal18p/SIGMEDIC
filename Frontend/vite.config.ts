import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import fs from 'fs';
import path from 'path';
import { gzipSync } from 'zlib';

const ruta = (...partes: string[]) => path.resolve(__dirname, ...partes);

// Demo estática (`npm run build:demo`): el código del backend se ejecuta en el
// navegador, y estos módulos reemplazan a los que necesitan Node.js.
const MODULOS_DEMO: Record<string, string> = {
  [ruta('../Backend/src/config/db.js')]: ruta('demo/db.js'),
  [ruta('../Backend/src/config/env.js')]: ruta('demo/env.js'),
  [ruta('../Backend/src/middlewares/limites.middleware.js')]: ruta('demo/limites.js'),
};
const PAQUETES_DEMO: Record<string, string> = {
  express: ruta('demo/express.js'),
  jsonwebtoken: ruta('demo/jsonwebtoken.js'),
  crypto: ruta('demo/crypto.js'),
};

const backendEnNavegador = (): Plugin => ({
  name: 'backend-en-navegador',
  enforce: 'pre',
  async resolveId(id, origen, opciones) {
    if (!origen?.startsWith(ruta('../Backend/src'))) return null;
    if (id in PAQUETES_DEMO) return PAQUETES_DEMO[id];
    if (id.startsWith('.')) {
      return MODULOS_DEMO[path.resolve(path.dirname(origen), id)] ?? null;
    }
    // Los demás paquetes se toman de las dependencias del frontend
    return this.resolve(
      id === 'bcrypt' ? 'bcryptjs' : id,
      ruta('demo/servidor.js'),
      { ...opciones, skipSelf: true }
    );
  },
});

// PGlite pesa unos 16 MB. Se publica comprimido (unos 5 MB) para que la primera
// carga no dependa de la compresión del hosting; demo/db.js lo descomprime.
const PREFIJO_COMPRIMIDO = 'comprimido:';
const archivosComprimidos = (): Plugin => ({
  name: 'archivos-comprimidos',
  resolveId: (id) => (id.startsWith(PREFIJO_COMPRIMIDO) ? `\0${id}` : null),
  load(id) {
    if (!id.startsWith(`\0${PREFIJO_COMPRIMIDO}`)) return null;
    const archivo = id.slice(PREFIJO_COMPRIMIDO.length + 1);
    const referencia = this.emitFile({
      type: 'asset',
      name: `${archivo}.gz.bin`,
      source: gzipSync(
        fs.readFileSync(ruta('node_modules/@electric-sql/pglite/dist', archivo)),
        { level: 9 }
      ),
    });
    return `export default import.meta.ROLLUP_FILE_URL_${referencia}`;
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'demo' ? [backendEnNavegador(), archivosComprimidos()] : [])],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': ruta('src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'build',
  },
  server: {
    port: 5173,
    open: true,
    proxy: { '/api': 'http://localhost:3000' },
  },
}));
