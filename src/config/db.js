import postgres from 'postgres';

// Patrón Singleton: una sola conexión (pool) compartida por todo el servicio
export class Conexion {
  static #instancia = null;

  static obtener() {
    if (!Conexion.#instancia) {
      Conexion.#instancia = postgres(process.env.DATABASE_URL, {
        ssl: process.env.DB_SSL === 'false' ? false : 'require', // DB_SSL=false solo para pruebas locales
        prepare: false, // necesario con el pooler en modo transaction (Vercel)
        max: 5,
        idle_timeout: 20,
        connect_timeout: 30
      });
    }
    return Conexion.#instancia;
  }
}
