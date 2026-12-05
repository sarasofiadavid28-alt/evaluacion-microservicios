import { UsuarioRepository } from '../repositories/UsuarioRepository.js';
import { TelefonoRepository } from '../repositories/TelefonoRepository.js';
import { PerfilSocialRepository } from '../repositories/PerfilSocialRepository.js';
import { Usuario } from '../models/Usuario.js';
import { Telefono } from '../models/Telefono.js';
import { PerfilSocial } from '../models/PerfilSocial.js';
import { noEncontrado } from './comun.js';
import { cadena, validarCuerpo, Texto, FechaNoFutura } from '../utils/reglas.js';

// Cadena de responsabilidad: reporta todos los campos inválidos a la vez
const validarUsuario = (d) =>
  validarCuerpo(cadena(new Texto('nombre', 100), new Texto('apellido', 100), new FechaNoFutura('fechaNacimiento'), new Texto('ciudad', 100)), d);

// Solo se toman los campos permitidos: edad y estado nunca vienen del cliente
const desdeCuerpo = (d = {}) => ({ nombre: d.nombre, apellido: d.apellido, fechaNacimiento: d.fechaNacimiento, ciudad: d.ciudad });

export const UsuarioService = {
  async listar() {
    return (await UsuarioRepository.listar()).map((f) => Usuario.desdeFila(f).toJSON());
  },

  // Todo junto (personas + teléfonos + perfiles): lo consume el microservicio de reportes
  async completo() {
    const [personas, telefonos, perfiles] = await Promise.all([
      UsuarioRepository.listar(),
      TelefonoRepository.listar(),
      PerfilSocialRepository.listar()
    ]);
    return personas.map((f) => ({
      ...Usuario.desdeFila(f).toJSON(),
      telefonos: telefonos.filter((t) => t.usuario_id === f.id).map((t) => Telefono.desdeFila(t).toJSON()),
      perfiles: perfiles.filter((p) => p.usuario_id === f.id).map((p) => PerfilSocial.desdeFila(p).toJSON())
    }));
  },

  async obtener(id) {
    const fila = await UsuarioRepository.obtener(id);
    if (!fila) throw noEncontrado('Persona');
    const [telefonos, perfiles] = await Promise.all([TelefonoRepository.porUsuario(id), PerfilSocialRepository.porUsuario(id)]);
    return {
      ...Usuario.desdeFila(fila).toJSON(),
      telefonos: telefonos.map((t) => Telefono.desdeFila(t).toJSON()),
      perfiles: perfiles.map((p) => PerfilSocial.desdeFila(p).toJSON())
    };
  },

  async crear(datos) {
    validarUsuario(datos);
    const usuario = new Usuario(desdeCuerpo(datos));
    return Usuario.desdeFila(await UsuarioRepository.crear(usuario)).toJSON();
  },

  async actualizar(id, datos) {
    validarUsuario(datos);
    const usuario = new Usuario(desdeCuerpo(datos));
    const fila = await UsuarioRepository.actualizar(id, usuario);
    if (!fila) throw noEncontrado('Persona');
    return Usuario.desdeFila(fila).toJSON();
  },

  // Borrado lógico
  async eliminar(id) {
    if (!(await UsuarioRepository.desactivar(id))) throw noEncontrado('Persona');
  }
};
