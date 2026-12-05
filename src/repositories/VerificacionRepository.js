import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

// Los vencimientos se calculan en la base de datos (una sola fuente de tiempo)
export const VerificacionRepository = {
  async anularPendientes(cuentaId) {
    await db()`update authentication.codigo_verificacion set anulado = true
               where cuenta_id = ${cuentaId} and usado = false and anulado = false`;
  },
  async crear(cuentaId, codigoHash, minutos) {
    await db()`insert into authentication.codigo_verificacion (cuenta_id, codigo_hash, expira_en)
               values (${cuentaId}, ${codigoHash}, now() + ${minutos}::int * interval '1 minute')`;
  },
  async ultimaActiva(cuentaId) {
    const f = await db()`select id, codigo_hash, intentos, (expira_en <= now()) as vencido
                from authentication.codigo_verificacion
                where cuenta_id = ${cuentaId} and usado = false and anulado = false
                order by id desc limit 1`;
    return f[0] ?? null;
  },
  async sumarIntento(id) {
    const f = await db()`update authentication.codigo_verificacion set intentos = intentos + 1 where id = ${id} returning intentos`;
    return f[0].intentos;
  },
  async anular(id) {
    await db()`update authentication.codigo_verificacion set anulado = true where id = ${id}`;
  },
  async marcarUsado(id) {
    const f = await db()`update authentication.codigo_verificacion set usado = true
                where id = ${id} and usado = false and anulado = false returning id`;
    return f.length > 0;
  }
};
