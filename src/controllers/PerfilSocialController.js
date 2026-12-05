import { PerfilSocialService } from '../services/PerfilSocialService.js';
import { manejar } from '../utils/manejar.js';
import { idPositivo } from '../utils/reglas.js';

const ids = (req) => [idPositivo(req.params.redSocialId, 'redSocialId'), idPositivo(req.params.usuarioId, 'usuarioId')];

export const PerfilSocialController = {
  listar: manejar(async (req, res) => res.json(await PerfilSocialService.listar())),
  porUsuario: manejar(async (req, res) => res.json(await PerfilSocialService.porUsuario(idPositivo(req.params.usuarioId, 'usuarioId')))),
  crear: manejar(async (req, res) => res.status(201).json(await PerfilSocialService.crear(req.body))),
  actualizar: manejar(async (req, res) => res.json(await PerfilSocialService.actualizar(...ids(req), req.body))),
  eliminar: manejar(async (req, res) => {
    await PerfilSocialService.eliminar(...ids(req));
    res.json({ mensaje: 'Perfil social eliminado' });
  })
};
