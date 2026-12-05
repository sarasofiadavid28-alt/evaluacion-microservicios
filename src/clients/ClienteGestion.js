import { AppError } from '../utils/AppError.js';
import { requerida } from '../utils/entorno.js';

// Cliente base: pide por HTTPS las personas con sus teléfonos y perfiles, reenviando el token del usuario
export class ClienteGestionHttp {
  async obtenerPersonas(token) {
    const url = `${requerida('GESTION_URL').replace(/\/$/, '')}/api/usuarios/completo`;
    let respuesta;
    try {
      respuesta = await fetch(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(Number(process.env.GESTION_TIMEOUT_MS) || 40000)
      });
    } catch (error) {
      console.error('[ClienteGestion] sin respuesta:', error.message);
      throw new AppError(503, 'El servicio de gestión de personal no está disponible. Intenta de nuevo en un momento.');
    }
    if (respuesta.status === 401) throw new AppError(401, 'El servicio de gestión de personal rechazó la sesión');
    if (!respuesta.ok) {
      console.error('[ClienteGestion] respuesta', respuesta.status);
      throw new AppError(502, 'El servicio de gestión de personal respondió con un error');
    }
    try {
      const personas = await respuesta.json();
      if (!Array.isArray(personas)) throw new Error('formato inesperado');
      return personas;
    } catch {
      throw new AppError(502, 'El servicio de gestión de personal envió una respuesta no válida');
    }
  }
}

// Patrón Decorator: añaden comportamiento al cliente sin modificarlo
export class ConReintentos {
  constructor(cliente, { reintentos = 1, esperaMs = 2000 } = {}) {
    this.cliente = cliente;
    this.reintentos = reintentos;
    this.esperaMs = esperaMs;
  }
  async obtenerPersonas(token) {
    for (let intento = 0; ; intento++) {
      try {
        return await this.cliente.obtenerPersonas(token);
      } catch (error) {
        const reintentable = error instanceof AppError && (error.estado === 502 || error.estado === 503);
        if (!reintentable || intento >= this.reintentos) throw error;
        await new Promise((r) => setTimeout(r, this.esperaMs));
      }
    }
  }
}

export class ConRegistroDeTiempos {
  constructor(cliente) {
    this.cliente = cliente;
  }
  async obtenerPersonas(token) {
    const inicio = Date.now();
    try {
      return await this.cliente.obtenerPersonas(token);
    } finally {
      console.log(`[ClienteGestion] consulta a gestión: ${Date.now() - inicio} ms`);
    }
  }
}

export const crearClienteGestion = () => new ConRegistroDeTiempos(new ConReintentos(new ClienteGestionHttp()));
