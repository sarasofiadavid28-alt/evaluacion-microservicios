// Crea (o deja) una cuenta de prueba YA VERIFICADA, para entregarla al instructor.
// Uso: node scripts/crear-cuenta-prueba.js correo@ejemplo.com 'ClaveSegura123'
import 'dotenv/config';
import { CuentaRepository } from '../src/repositories/CuentaRepository.js';
import { Conexion } from '../src/config/db.js';
import { hashPassword, normalizarCorreo } from '../src/utils/seguridad.js';
import { cadena, validarCuerpo, CorreoValido, PasswordSegura } from '../src/utils/reglas.js';

const [correo, password, nombre = 'Cuenta de prueba'] = process.argv.slice(2);
try {
  validarCuerpo(cadena(new CorreoValido('correo'), new PasswordSegura('password')), { correo, password });
  const c = normalizarCorreo(correo);
  const existente = await CuentaRepository.porCorreo(c);
  if (existente) {
    console.log(`La cuenta ${c} ya existe (id ${existente.id}). No se modificó.`);
  } else {
    const fila = await CuentaRepository.crear({ correo: c, nombre, passwordHash: await hashPassword(password), verificada: true });
    console.log(`Cuenta de prueba creada y verificada: ${fila.correo} (id ${fila.id})`);
  }
} catch (error) {
  console.error('No se pudo crear la cuenta:', error.detalles ?? error.message);
  process.exitCode = 1;
} finally {
  await Conexion.obtener().end();
}
