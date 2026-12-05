import { VerificacionRepository } from '../repositories/VerificacionRepository.js';
import { CuentaRepository } from '../repositories/CuentaRepository.js';
import { AppError } from '../utils/AppError.js';
import { codigoNumerico, sha256, iguales, normalizarCorreo } from '../utils/seguridad.js';
import { cadena, validarCuerpo, CorreoValido, CodigoSeisDigitos } from '../utils/reglas.js';

export const MINUTOS_CODIGO = 15;
export const MAX_INTENTOS = 5;

const hashDe = (cuentaId, codigo) => sha256(`${cuentaId}:${codigo}`);

export const VerificacionService = {
  // Crea un código nuevo y anula los anteriores. En la BD solo queda su hash.
  async emitir(cuentaId) {
    await VerificacionRepository.anularPendientes(cuentaId);
    const codigo = codigoNumerico();
    await VerificacionRepository.crear(cuentaId, hashDe(cuentaId, codigo), MINUTOS_CODIGO);
    return codigo;
  },

  async verificar({ correo, codigo }) {
    validarCuerpo(cadena(new CorreoValido('correo'), new CodigoSeisDigitos('codigo')), { correo, codigo });
    const invalido = () => new AppError(400, 'Código inválido, ya utilizado o vencido');

    const cuenta = await CuentaRepository.porCorreo(normalizarCorreo(correo));
    if (!cuenta || cuenta.verificada) throw invalido();

    const registro = await VerificacionRepository.ultimaActiva(cuenta.id);
    if (!registro || registro.vencido) throw invalido();
    if (registro.intentos >= MAX_INTENTOS) {
      await VerificacionRepository.anular(registro.id);
      throw invalido();
    }

    if (!iguales(registro.codigo_hash, hashDe(cuenta.id, String(codigo).trim()))) {
      const intentos = await VerificacionRepository.sumarIntento(registro.id);
      if (intentos >= MAX_INTENTOS) await VerificacionRepository.anular(registro.id);
      throw invalido();
    }

    if (!(await VerificacionRepository.marcarUsado(registro.id))) throw invalido();
    await CuentaRepository.marcarVerificada(cuenta.id);
  }
};
