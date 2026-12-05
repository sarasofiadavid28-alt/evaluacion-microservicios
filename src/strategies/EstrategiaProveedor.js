import { AppError } from '../utils/AppError.js';
import { requerida } from '../utils/entorno.js';
import { CuentaProveedorService } from '../services/CuentaProveedorService.js';

const ESPERA_MS = 15000;

// Base de las estrategias OAuth 2.0 (Authorization Code): lo común vive aquí, lo específico en cada proveedor
export class EstrategiaProveedor {
  get redirectUri() {
    return `${requerida('PUBLIC_URL')}/api/auth/${this.nombre}/callback`;
  }

  async autenticar({ code }) {
    const accessToken = await this.intercambiarCodigo(code);
    const perfilBruto = await this.obtenerPerfil(accessToken);
    return CuentaProveedorService.resolver(this.adaptador.adaptar(perfilBruto));
  }

  async llamar(url, opciones, mensajeError) {
    try {
      const respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(ESPERA_MS) });
      if (!respuesta.ok) {
        console.error(`[OAuth ${this.nombre}] ${respuesta.status}`, await respuesta.text().catch(() => ''));
        throw new AppError(502, mensajeError);
      }
      return await respuesta.json();
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error(`[OAuth ${this.nombre}]`, error.message);
      throw new AppError(502, mensajeError);
    }
  }
}
