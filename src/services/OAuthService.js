import { CuentaRepository } from '../repositories/CuentaRepository.js';
import { OAuthRepository } from '../repositories/OAuthRepository.js';
import { AppError } from '../utils/AppError.js';
import { aleatorioHex, sha256 } from '../utils/seguridad.js';
import { EstrategiaFactory } from '../strategies/EstrategiaFactory.js';
import { TokenService } from './TokenService.js';

const soloProveedor = (nombre) => {
  if (!['google', 'facebook'].includes(nombre)) throw new AppError(404, 'Proveedor no soportado');
  return EstrategiaFactory.crear(nombre);
};

export const OAuthService = {
  // Paso 1: state aleatorio guardado en la BD y dirección de autorización del proveedor
  async iniciar(proveedor) {
    const estrategia = soloProveedor(proveedor);
    const state = aleatorioHex(32);
    let url;
    try {
      url = estrategia.urlAutorizacion(state); // falla si faltan las credenciales del proveedor
    } catch (error) {
      console.error(`[OAuth ${proveedor}] configuración incompleta:`, error.message);
      throw new AppError(503, `El ingreso con ${proveedor === 'google' ? 'Google' : 'Facebook'} no está configurado en este servicio`);
    }
    await OAuthRepository.guardarState(state, proveedor);
    return url;
  },

  // Paso 2: callback. Devuelve { codigo } (un solo uso, 5 min) o { error } para redirigir a la app
  async callback(proveedor, { code, state, error } = {}) {
    const estrategia = soloProveedor(proveedor);
    if (!state || !(await OAuthRepository.consumirState(String(state), proveedor))) {
      throw new AppError(400, 'Parámetro state inválido o vencido. Inicia el ingreso de nuevo.');
    }
    try {
      if (error) {
        throw new AppError(400, error === 'access_denied' ? 'Cancelaste el ingreso con el proveedor' : 'El proveedor rechazó el ingreso');
      }
      if (!code) throw new AppError(400, 'El proveedor no entregó el código de autorización');

      const cuenta = await estrategia.autenticar({ code: String(code) });
      const codigo = aleatorioHex(32);
      await OAuthRepository.guardarCodigo(sha256(codigo), cuenta.id);
      return { codigo };
    } catch (e) {
      if (!(e instanceof AppError)) console.error(`[OAuth ${proveedor}]`, e);
      return { error: e instanceof AppError ? e.message : 'Error interno al iniciar sesión' };
    }
  },

  // Paso 3: el cliente cambia el código de un solo uso por el JWT (el JWT nunca viaja en la URL)
  async canjear(codigo) {
    if (typeof codigo !== 'string' || codigo.length < 16) throw new AppError(401, 'Código inválido, ya utilizado o vencido');
    const cuentaId = await OAuthRepository.consumirCodigo(sha256(codigo));
    if (!cuentaId) throw new AppError(401, 'Código inválido, ya utilizado o vencido');
    return TokenService.emitir(await CuentaRepository.porId(cuentaId));
  }
};
