import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);

// Contraseñas: scrypt con sal aleatoria por cuenta. Formato guardado: scrypt$<sal>$<hash>
export async function hashPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = (await scrypt(password, sal, 64)).toString('hex');
  return `scrypt$${sal}$${hash}`;
}

export async function verificarPassword(password, guardado) {
  const [tipo, sal, hash] = String(guardado ?? '').split('$');
  if (tipo !== 'scrypt' || !sal || !hash) return false;
  const calculado = await scrypt(password, sal, 64);
  const esperado = Buffer.from(hash, 'hex');
  return esperado.length === calculado.length && crypto.timingSafeEqual(esperado, calculado);
}

export const sha256 = (texto) => crypto.createHash('sha256').update(texto).digest('hex');
export const aleatorioHex = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');
export const codigoNumerico = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');

export function iguales(hexA, hexB) {
  const a = Buffer.from(hexA, 'hex');
  const b = Buffer.from(hexB, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const normalizarCorreo = (correo) => String(correo).trim().toLowerCase();
