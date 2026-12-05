import { RedSocialRepository } from '../repositories/RedSocialRepository.js';
import { RedSocial } from '../models/RedSocial.js';
import { AppError } from '../utils/AppError.js';
import { noEncontrado } from './comun.js';

export const RedSocialService = {
  async listar() {
    return (await RedSocialRepository.listar()).map((f) => RedSocial.desdeFila(f).toJSON());
  },
  async crear(datos = {}) {
    const red = new RedSocial({ nombre: datos.nombre });
    return RedSocial.desdeFila(await RedSocialRepository.crear(red)).toJSON();
  },
  async actualizar(id, datos = {}) {
    const red = new RedSocial({ nombre: datos.nombre });
    const fila = await RedSocialRepository.actualizar(id, red);
    if (!fila) throw noEncontrado('Red social');
    return RedSocial.desdeFila(fila).toJSON();
  },
  async eliminar(id) {
    if (!(await RedSocialRepository.obtener(id))) throw noEncontrado('Red social');
    if ((await RedSocialRepository.contarPerfiles(id)) > 0) {
      throw new AppError(409, 'No se puede eliminar: la red social tiene perfiles asociados');
    }
    await RedSocialRepository.eliminar(id);
  }
};
