import { CuentaRepository } from '../repositories/CuentaRepository.js';
import { AppError } from '../utils/AppError.js';
import { verificarPassword, hashPassword, normalizarCorreo } from '../utils/seguridad.js';
import { cadena, validarCuerpo, CorreoValido, Texto } from '../utils/reglas.js';

let hashFalso = null; // para gastar el mismo tiempo cuando el correo no existe

// Estrategia 1: ingreso con correo y contraseña
export class EstrategiaCorreo {
  async autenticar({ correo, password }) {
    validarCuerpo(cadena(new CorreoValido('correo'), new Texto('password', 128)), { correo, password });

    const cuenta = await CuentaRepository.porCorreo(normalizarCorreo(correo));
    hashFalso ??= await hashPassword('contraseña-inexistente');
    const coincide = await verificarPassword(password, cuenta?.password_hash ?? hashFalso);

    // Mismo mensaje para correo inexistente, cuenta sin contraseña o clave errada
    if (!cuenta || !cuenta.password_hash || !coincide) throw new AppError(401, 'Correo o contraseña incorrectos');
    if (!cuenta.verificada) throw new AppError(403, 'La cuenta aún no está verificada. Revisa tu correo o solicita el reenvío.');
    return cuenta;
  }
}
