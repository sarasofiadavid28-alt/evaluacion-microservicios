import { EstrategiaCorreo } from './EstrategiaCorreo.js';
import { EstrategiaGoogle } from './EstrategiaGoogle.js';
import { EstrategiaFacebook } from './EstrategiaFacebook.js';
import { AppError } from '../utils/AppError.js';

// Patrón Factory Method: crea la estrategia de ingreso según el método pedido
export class EstrategiaFactory {
  static crear(metodo) {
    switch (metodo) {
      case 'correo': return new EstrategiaCorreo();
      case 'google': return new EstrategiaGoogle();
      case 'facebook': return new EstrategiaFacebook();
      default: throw new AppError(404, 'Método de ingreso no soportado');
    }
  }
}
