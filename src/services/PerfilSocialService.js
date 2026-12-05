import { PerfilSocialRepository } from '../repositories/PerfilSocialRepository.js';
import { RedSocialRepository } from '../repositories/RedSocialRepository.js';
import { PerfilSocial } from '../models/PerfilSocial.js';
import { AppError } from '../utils/AppError.js';
import { exigirPersona, noEncontrado } from './comun.js';
import { cadena, validarCuerpo, EnteroPositivo, UrlWeb } from '../utils/reglas.js';

const validarPerfil = (d) => validarCuerpo(cadena(new EnteroPositivo('redSocialId'), new EnteroPositivo('usuarioId'), new UrlWeb('urlPerfil', 255)), d);

const aJSON = (f) => PerfilSocial.desdeFila(f).toJSON();

export const PerfilSocialService = {
  async listar() {
    return (await PerfilSocialRepository.listar()).map(aJSON);
  },
  async porUsuario(usuarioId) {
    await exigirPersona(usuarioId);
    return (await PerfilSocialRepository.porUsuario(usuarioId)).map(aJSON);
  },
  async crear(datos = {}) {
    validarPerfil(datos);
    const perfil = new PerfilSocial({ redSocialId: datos.redSocialId, usuarioId: datos.usuarioId, urlPerfil: datos.urlPerfil });
    await exigirPersona(perfil.usuarioId);
    if (!(await RedSocialRepository.obtener(perfil.redSocialId))) {
      throw new AppError(400, 'La red social indicada no existe', [{ campo: 'redSocialId', mensaje: 'no existe' }]);
    }
    if (await PerfilSocialRepository.obtener(perfil.redSocialId, perfil.usuarioId)) {
      throw new AppError(409, 'La persona ya tiene un perfil en esa red social');
    }
    return aJSON(await PerfilSocialRepository.crear(perfil));
  },
  async actualizar(redSocialId, usuarioId, datos = {}) {
    const perfil = new PerfilSocial({ redSocialId, usuarioId, urlPerfil: datos.urlPerfil });
    const fila = await PerfilSocialRepository.actualizar(perfil.redSocialId, perfil.usuarioId, perfil.urlPerfil);
    if (!fila) throw noEncontrado('Perfil social');
    return aJSON(fila);
  },
  async eliminar(redSocialId, usuarioId) {
    if (!(await PerfilSocialRepository.eliminar(redSocialId, usuarioId))) throw noEncontrado('Perfil social');
  }
};
