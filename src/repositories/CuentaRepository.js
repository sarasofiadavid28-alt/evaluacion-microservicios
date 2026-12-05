import { Conexion } from '../config/db.js';

const db = () => Conexion.obtener();

export const CuentaRepository = {
  async porCorreo(correo) {
    const f = await db()`select id, correo, nombre, password_hash, verificada from authentication.cuenta where correo = ${correo}`;
    return f[0] ?? null;
  },
  async porId(id) {
    const f = await db()`select id, correo, nombre, password_hash, verificada from authentication.cuenta where id = ${id}`;
    return f[0] ?? null;
  },
  async crear({ correo, nombre, passwordHash, verificada = false }) {
    const f = await db()`insert into authentication.cuenta (correo, nombre, password_hash, verificada)
                values (${correo}, ${nombre}, ${passwordHash}, ${verificada})
                returning id, correo, nombre, password_hash, verificada`;
    return f[0];
  },
  async marcarVerificada(id) {
    await db()`update authentication.cuenta set verificada = true where id = ${id}`;
  },
  async anularPassword(id) {
    await db()`update authentication.cuenta set password_hash = null where id = ${id}`;
  },
  async proveedores(cuentaId) {
    const f = await db()`select proveedor from authentication.identidad_proveedor where cuenta_id = ${cuentaId} order by proveedor`;
    return f.map((x) => x.proveedor);
  },
  async porIdentidad(proveedor, uid) {
    const f = await db()`select c.id, c.correo, c.nombre, c.password_hash, c.verificada
                from authentication.identidad_proveedor i join authentication.cuenta c on c.id = i.cuenta_id
                where i.proveedor = ${proveedor} and i.proveedor_uid = ${uid}`;
    return f[0] ?? null;
  },
  async crearIdentidad(cuentaId, proveedor, uid) {
    await db()`insert into authentication.identidad_proveedor (cuenta_id, proveedor, proveedor_uid) values (${cuentaId}, ${proveedor}, ${uid})`;
  }
};
