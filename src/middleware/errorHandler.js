import { AppError } from '../utils/AppError.js';

export function noEncontrada(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada', detalles: [] });
}

// Manejador central: traduce errores a códigos HTTP sin exponer trazas ni SQL
export function manejadorErrores(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.estado).json({ error: err.message, detalles: err.detalles });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo no es un JSON válido', detalles: [] });
  }
  if (err.code === '23505') return res.status(409).json({ error: 'Registro duplicado', detalles: [] });
  if (err.code === '23503') return res.status(400).json({ error: 'Referencia inexistente', detalles: [] });
  if (['22P02', '22007', '22008', '22001'].includes(err.code)) {
    return res.status(400).json({ error: 'Dato con formato inválido', detalles: [] });
  }
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}
