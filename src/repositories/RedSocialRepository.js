import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

export const RedSocialRepository = {
  async listar() {
    return db()`select id, nombre from personal_management.red_social order by id`;
  },
  async obtener(id) {
    const filas = await db()`select id, nombre from personal_management.red_social where id = ${id}`;
    return filas[0] ?? null;
  },
  async crear(r) {
    const filas = await db()`insert into personal_management.red_social (nombre) values (${r.nombre}) returning id, nombre`;
    return filas[0];
  },
  async actualizar(id, r) {
    const filas = await db()`update personal_management.red_social set nombre = ${r.nombre} where id = ${id} returning id, nombre`;
    return filas[0] ?? null;
  },
  async contarPerfiles(id) {
    const filas = await db()`select count(*)::int as total from personal_management.perfil_social where red_social_id = ${id}`;
    return filas[0].total;
  },
  async eliminar(id) {
    const filas = await db()`delete from personal_management.red_social where id = ${id} returning id`;
    return filas.length > 0;
  }
};
