import { UsuarioService } from '../services/UsuarioService.js';
import { manejar } from '../utils/manejar.js';
import { idPositivo } from '../utils/reglas.js';

export const UsuarioController = {
  listar: manejar(async (req, res) => res.json(await UsuarioService.listar())),
  completo: manejar(async (req, res) => res.json(await UsuarioService.completo())),
  obtener: manejar(async (req, res) => res.json(await UsuarioService.obtener(idPositivo(req.params.id)))),
  crear: manejar(async (req, res) => res.status(201).json(await UsuarioService.crear(req.body))),
  actualizar: manejar(async (req, res) => res.json(await UsuarioService.actualizar(idPositivo(req.params.id), req.body))),
  eliminar: manejar(async (req, res) => {
    await UsuarioService.eliminar(idPositivo(req.params.id));
    res.json({ mensaje: 'Persona eliminada' });
  })
};
