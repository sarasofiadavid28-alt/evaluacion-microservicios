import { CuentaRepository } from '../repositories/CuentaRepository.js';
import { Cuenta } from '../models/Cuenta.js';
import { AppError } from '../utils/AppError.js';
import { eventos } from '../utils/Publicador.js';
import { hashPassword, normalizarCorreo } from '../utils/seguridad.js';
import { cadena, validarCuerpo, CorreoValido, PasswordSegura, Texto } from '../utils/reglas.js';
import { VerificacionService } from './VerificacionService.js';
import { TokenService } from './TokenService.js';
import { EstrategiaFactory } from '../strategies/EstrategiaFactory.js';

export const AuthService = {
  async registrar({ correo, password, nombre } = {}) {
    validarCuerpo(cadena(new CorreoValido('correo'), new PasswordSegura('password'), new Texto('nombre', 100)), { correo, password, nombre });

    const cuenta = new Cuenta({ correo, nombre }); // normaliza y valida (campos privados)
    if (await CuentaRepository.porCorreo(cuenta.correo)) throw new AppError(409, 'El correo ya está registrado');

    const fila = await CuentaRepository.crear({
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      passwordHash: await hashPassword(password)
    });

    // Observer: el evento dispara el envío del correo. Si falla, la cuenta queda creada y se puede pedir el reenvío.
    const [envio] = await eventos.publicar('cuenta.registrada', { cuenta: fila });
    return envio.ok
      ? { mensaje: 'Cuenta creada. Revisa tu correo e ingresa el código de verificación.', correoEnviado: true, cuenta: Cuenta.desdeFila(fila).toJSON() }
      : { mensaje: 'Cuenta creada, pero no se pudo enviar el correo de verificación. Solicita el reenvío.', correoEnviado: false, cuenta: Cuenta.desdeFila(fila).toJSON() };
  },

  async verificar(datos = {}) {
    await VerificacionService.verificar(datos);
    return { mensaje: 'Correo verificado. Ya puedes iniciar sesión.' };
  },

  // Respuesta 200 igual exista o no el correo (no revela qué correos están registrados)
  async reenviar({ correo } = {}) {
    validarCuerpo(new CorreoValido('correo'), { correo });
    const cuenta = await CuentaRepository.porCorreo(normalizarCorreo(correo));
    if (cuenta && !cuenta.verificada) {
      const [envio] = await eventos.publicar('verificacion.reenviada', { cuenta });
      if (!envio.ok) throw envio.error instanceof AppError ? envio.error : new AppError(502, 'No se pudo enviar el correo de verificación');
    }
    return { mensaje: 'Si el correo está registrado y pendiente de verificación, se envió un nuevo código.' };
  },

  async login(datos = {}) {
    const cuenta = await EstrategiaFactory.crear('correo').autenticar(datos);
    return TokenService.emitir(cuenta);
  },

  async perfil(cuentaId) {
    const fila = await CuentaRepository.porId(Number(cuentaId));
    if (!fila) throw new AppError(401, 'La cuenta de la sesión ya no existe');
    return { ...Cuenta.desdeFila(fila).toJSON(), proveedores: await CuentaRepository.proveedores(fila.id) };
  }
};
