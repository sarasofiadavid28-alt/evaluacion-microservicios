import { AuthService } from '../services/AuthService.js';
import { manejar } from '../utils/manejar.js';

export const AuthController = {
  registro: manejar(async (req, res) => res.status(201).json(await AuthService.registrar(req.body))),
  verificar: manejar(async (req, res) => res.json(await AuthService.verificar(req.body))),
  reenviar: manejar(async (req, res) => res.json(await AuthService.reenviar(req.body))),
  login: manejar(async (req, res) => res.json(await AuthService.login(req.body))),
  perfil: manejar(async (req, res) => res.json(await AuthService.perfil(req.cuenta.sub)))
};
