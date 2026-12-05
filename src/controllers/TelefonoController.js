import { TelefonoService } from '../services/TelefonoService.js';
import { manejar } from '../utils/manejar.js';
import { idPositivo } from '../utils/reglas.js';

export const TelefonoController = {
  listar: manejar(async (req, res) => res.json(await TelefonoService.listar())),
  porUsuario: manejar(async (req, res) => res.json(await TelefonoService.porUsuario(idPositivo(req.params.usuarioId, 'usuarioId')))),
  crear: manejar(async (req, res) => res.status(201).json(await TelefonoService.crear(req.body))),
  actualizar: manejar(async (req, res) => res.json(await TelefonoService.actualizar(idPositivo(req.params.id), req.body))),
  eliminar: manejar(async (req, res) => {
    await TelefonoService.eliminar(idPositivo(req.params.id));
    res.json({ mensaje: 'Teléfono eliminado' });
  })
};
