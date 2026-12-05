import { UsuarioRepository } from '../repositories/UsuarioRepository.js';
import { AppError } from '../utils/AppError.js';

export async function exigirPersona(usuarioId) {
  if (!(await UsuarioRepository.obtener(usuarioId))) {
    throw new AppError(400, 'La persona indicada no existe', [{ campo: 'usuarioId', mensaje: 'no existe o está inactiva' }]);
  }
}

export const noEncontrado = (recurso) => new AppError(404, `No se encontró: ${recurso}`);
