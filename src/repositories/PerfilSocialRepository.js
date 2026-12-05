import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

export const PerfilSocialRepository = {
  async listar() {
    return db()`select p.red_social_id, p.usuario_id, p.url_perfil, r.nombre as red_social
                from personal_management.perfil_social p
                join personal_management.red_social r on r.id = p.red_social_id
                join personal_management.usuario u on u.id = p.usuario_id
                where u.estado = 1 order by p.usuario_id, p.red_social_id`;
  },
  async porUsuario(usuarioId) {
    return db()`select p.red_social_id, p.usuario_id, p.url_perfil, r.nombre as red_social
                from personal_management.perfil_social p
                join personal_management.red_social r on r.id = p.red_social_id
                where p.usuario_id = ${usuarioId} order by p.red_social_id`;
  },
  async obtener(redSocialId, usuarioId) {
    const filas = await db()`select p.red_social_id, p.usuario_id, p.url_perfil, r.nombre as red_social
                from personal_management.perfil_social p
                join personal_management.red_social r on r.id = p.red_social_id
                where p.red_social_id = ${redSocialId} and p.usuario_id = ${usuarioId}`;
    return filas[0] ?? null;
  },
  async crear(p) {
    await db()`insert into personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
               values (${p.redSocialId}, ${p.usuarioId}, ${p.urlPerfil})`;
    return this.obtener(p.redSocialId, p.usuarioId);
  },
  async actualizar(redSocialId, usuarioId, urlPerfil) {
    const filas = await db()`update personal_management.perfil_social set url_perfil = ${urlPerfil}
                where red_social_id = ${redSocialId} and usuario_id = ${usuarioId} returning red_social_id`;
    return filas.length ? this.obtener(redSocialId, usuarioId) : null;
  },
  async eliminar(redSocialId, usuarioId) {
    const filas = await db()`delete from personal_management.perfil_social
                where red_social_id = ${redSocialId} and usuario_id = ${usuarioId} returning red_social_id`;
    return filas.length > 0;
  }
};
