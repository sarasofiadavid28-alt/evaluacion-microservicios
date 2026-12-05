import { GeneradorPdfPersonas } from './GeneradorPdfPersonas.js';
import { AppError } from '../utils/AppError.js';

// Patrón Factory Method: elige el generador según el formato pedido (hoy solo PDF; mañana podría ser CSV)
export class GeneradorFactory {
  static crear(formato = 'pdf') {
    switch (formato) {
      case 'pdf': return new GeneradorPdfPersonas();
      default: throw new AppError(400, `Formato de reporte no soportado: ${formato}`);
    }
  }
}
