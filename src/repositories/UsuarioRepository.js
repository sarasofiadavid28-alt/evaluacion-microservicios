import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

export const UsuarioRepository = {
  async listar() {
    return db()`select id, nombre, apellido, to_char(fecha_nacimiento, 'YYYY-MM-DD') as fecha_nacimiento, ciudad, estado
                from personal_management.usuario where estado = 1 order by id`;
  },
  async obtener(id) {
    const filas = await db()`select id, nombre, apellido, to_char(fecha_nacimiento, 'YYYY-MM-DD') as fecha_nacimiento, ciudad, estado
                from personal_management.usuario where id = ${id} and estado = 1`;
    return filas[0] ?? null;
  },
  async crear(u) {
    const filas = await db()`insert into personal_management.usuario (nombre, apellido, fecha_nacimiento, ciudad)
                values (${u.nombre}, ${u.apellido}, ${u.fechaNacimiento}, ${u.ciudad})
                returning id, nombre, apellido, to_char(fecha_nacimiento, 'YYYY-MM-DD') as fecha_nacimiento, ciudad, estado`;
    return filas[0];
  },
  async actualizar(id, u) {
    const filas = await db()`update personal_management.usuario
                set nombre = ${u.nombre}, apellido = ${u.apellido}, fecha_nacimiento = ${u.fechaNacimiento}, ciudad = ${u.ciudad}
                where id = ${id} and estado = 1
                returning id, nombre, apellido, to_char(fecha_nacimiento, 'YYYY-MM-DD') as fecha_nacimiento, ciudad, estado`;
    return filas[0] ?? null;
  },
  async desactivar(id) {
    const filas = await db()`update personal_management.usuario set estado = 0 where id = ${id} and estado = 1 returning id`;
    return filas.length > 0;
  }
};
