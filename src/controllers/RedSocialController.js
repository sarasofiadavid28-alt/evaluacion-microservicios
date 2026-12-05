import { RedSocialService } from '../services/RedSocialService.js';
import { manejar } from '../utils/manejar.js';
import { idPositivo } from '../utils/reglas.js';

export const RedSocialController = {
  listar: manejar(async (req, res) => res.json(await RedSocialService.listar())),
  crear: manejar(async (req, res) => res.status(201).json(await RedSocialService.crear(req.body))),
  actualizar: manejar(async (req, res) => res.json(await RedSocialService.actualizar(idPositivo(req.params.id), req.body))),
  eliminar: manejar(async (req, res) => {
    await RedSocialService.eliminar(idPositivo(req.params.id));
    res.json({ mensaje: 'Red social eliminada' });
  })
};
