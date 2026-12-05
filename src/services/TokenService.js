import jwt from 'jsonwebtoken';
import { requerida } from '../utils/entorno.js';

// Los tres métodos de ingreso entregan exactamente el mismo tipo de token
export const TokenService = {
  emitir(cuenta) {
    const token = jwt.sign({ sub: String(cuenta.id), correo: cuenta.correo }, requerida('JWT_SECRET'), {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    });
    const { exp } = jwt.decode(token);
    return {
      token,
      tipo: 'Bearer',
      expiraEn: new Date(exp * 1000).toISOString(),
      cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre }
    };
  }
};
