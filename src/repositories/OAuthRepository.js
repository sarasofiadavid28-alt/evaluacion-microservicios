import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

export const OAuthRepository = {
  async guardarState(state, proveedor, minutos = 10) {
    await db()`delete from authentication.oauth_state where expira_en < now()`;
    await db()`insert into authentication.oauth_state (state, proveedor, expira_en)
               values (${state}, ${proveedor}, now() + ${minutos}::int * interval '1 minute')`;
  },
  // Un state solo sirve una vez: se borra al consumirlo
  async consumirState(state, proveedor) {
    const f = await db()`delete from authentication.oauth_state
                where state = ${state} and proveedor = ${proveedor} and expira_en > now() returning state`;
    return f.length > 0;
  },
  async guardarCodigo(codigoHash, cuentaId, minutos = 5) {
    await db()`delete from authentication.oauth_codigo where expira_en < now()`;
    await db()`insert into authentication.oauth_codigo (codigo_hash, cuenta_id, expira_en)
               values (${codigoHash}, ${cuentaId}, now() + ${minutos}::int * interval '1 minute')`;
  },
  // Marca como usado de forma atómica: dos peticiones simultáneas no pueden canjear el mismo código
  async consumirCodigo(codigoHash) {
    const f = await db()`update authentication.oauth_codigo set usado = true
                where codigo_hash = ${codigoHash} and usado = false and expira_en > now() returning cuenta_id`;
    return f[0]?.cuenta_id ?? null;
  }
};
