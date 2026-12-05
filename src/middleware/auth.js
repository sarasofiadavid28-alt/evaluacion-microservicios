import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

// Verifica por sí mismo el JWT emitido por el servicio de autenticación
export function verificarToken(req, res, next) {
  try {
    const cabecera = req.headers.authorization ?? '';
    const [esquema, token] = cabecera.split(' ');
    if (esquema !== 'Bearer' || !token) throw new AppError(401, 'Token requerido');
    try {
      req.cuenta = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new AppError(401, 'Token inválido o expirado');
    }
    next();
  } catch (error) {
    next(error);
  }
}
