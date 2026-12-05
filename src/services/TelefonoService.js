import { TelefonoRepository } from '../repositories/TelefonoRepository.js';
import { Telefono } from '../models/Telefono.js';
import { exigirPersona, noEncontrado } from './comun.js';
import { idPositivo, cadena, validarCuerpo, NumeroTelefono, UnoDe, EnteroPositivo } from '../utils/reglas.js';
import { TIPOS_TELEFONO } from '../models/Telefono.js';

const validarTelefono = (d) =>
  validarCuerpo(cadena(new NumeroTelefono('numero'), new UnoDe('tipo', TIPOS_TELEFONO), new EnteroPositivo('usuarioId')), d);

const desdeCuerpo = (d = {}) => validarTelefono(d) ?? new Telefono({ numero: d.numero, tipo: d.tipo, activo: d.activo, usuarioId: d.usuarioId });

export const TelefonoService = {
  async listar() {
    return (await TelefonoRepository.listar()).map((f) => Telefono.desdeFila(f).toJSON());
  },
  async porUsuario(usuarioId) {
    await exigirPersona(usuarioId);
    return (await TelefonoRepository.porUsuario(usuarioId)).map((f) => Telefono.desdeFila(f).toJSON());
  },
  async crear(datos) {
    const telefono = desdeCuerpo(datos);
    await exigirPersona(telefono.usuarioId);
    return Telefono.desdeFila(await TelefonoRepository.crear(telefono)).toJSON();
  },
  async actualizar(id, datos) {
    const telefono = desdeCuerpo(datos);
    await exigirPersona(telefono.usuarioId);
    const fila = await TelefonoRepository.actualizar(id, telefono);
    if (!fila) throw noEncontrado('Teléfono');
    return Telefono.desdeFila(fila).toJSON();
  },
  async eliminar(id) {
    idPositivo(id);
    if (!(await TelefonoRepository.eliminar(id))) throw noEncontrado('Teléfono');
  }
};
