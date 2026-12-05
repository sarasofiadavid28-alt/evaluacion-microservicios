import { CuentaRepository } from '../repositories/CuentaRepository.js';
import { VerificacionRepository } from '../repositories/VerificacionRepository.js';
import { AppError } from '../utils/AppError.js';
import { normalizarCorreo } from '../utils/seguridad.js';

// Una sola cuenta por correo: crea, o vincula la identidad del proveedor a la cuenta existente
export const CuentaProveedorService = {
  async resolver(perfil) {
    if (!perfil.uid) throw new AppError(502, 'El proveedor no entregó un identificador de usuario');
    if (!perfil.correo) {
      throw new AppError(400, 'El proveedor no entregó un correo electrónico. Usa otro método de ingreso o autoriza el acceso al correo.');
    }
    if (!perfil.correoVerificado) throw new AppError(400, 'El correo del proveedor no está verificado');

    const correo = normalizarCorreo(perfil.correo);

    const existente = await CuentaRepository.porIdentidad(perfil.proveedor, perfil.uid);
    if (existente) return existente;

    const porCorreo = await CuentaRepository.porCorreo(correo);
    if (porCorreo) {
      if (!porCorreo.verificada) {
        // Nadie puede apropiarse de un correo ajeno: se anula la contraseña puesta antes de verificar
        await CuentaRepository.anularPassword(porCorreo.id);
        await CuentaRepository.marcarVerificada(porCorreo.id);
        await VerificacionRepository.anularPendientes(porCorreo.id);
      }
      await CuentaRepository.crearIdentidad(porCorreo.id, perfil.proveedor, perfil.uid);
      return porCorreo;
    }

    const nueva = await CuentaRepository.crear({
      correo,
      nombre: (perfil.nombre ?? correo).slice(0, 100),
      passwordHash: null,
      verificada: true
    });
    await CuentaRepository.crearIdentidad(nueva.id, perfil.proveedor, perfil.uid);
    return nueva;
  }
};
