import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

export const TelefonoRepository = {
  async listar() {
    return db()`select t.id, t.numero, t.tipo, t.activo, t.usuario_id from personal_management.telefono t
                join personal_management.usuario u on u.id = t.usuario_id where u.estado = 1 order by t.id`;
  },
  async porUsuario(usuarioId) {
    return db()`select id, numero, tipo, activo, usuario_id from personal_management.telefono where usuario_id = ${usuarioId} order by id`;
  },
  async obtener(id) {
    const filas = await db()`select id, numero, tipo, activo, usuario_id from personal_management.telefono where id = ${id}`;
    return filas[0] ?? null;
  },
  async crear(t) {
    const filas = await db()`insert into personal_management.telefono (numero, tipo, activo, usuario_id)
                values (${t.numero}, ${t.tipo}, ${t.activo}, ${t.usuarioId}) returning id, numero, tipo, activo, usuario_id`;
    return filas[0];
  },
  async actualizar(id, t) {
    const filas = await db()`update personal_management.telefono set numero = ${t.numero}, tipo = ${t.tipo}, activo = ${t.activo}, usuario_id = ${t.usuarioId}
                where id = ${id} returning id, numero, tipo, activo, usuario_id`;
    return filas[0] ?? null;
  },
  async eliminar(id) {
    const filas = await db()`delete from personal_management.telefono where id = ${id} returning id`;
    return filas.length > 0;
  }
};
