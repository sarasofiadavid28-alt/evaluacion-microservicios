import { crearClienteGestion } from '../clients/ClienteGestion.js';
import { GeneradorFactory } from './GeneradorFactory.js';
import { AppError } from '../utils/AppError.js';

// Patrón Facade: una sola operación esconde la consulta a gestión, la organización de datos y el dibujo del PDF
export class ReporteFacade {
  constructor(cliente = crearClienteGestion()) {
    this.cliente = cliente;
  }

  async generarReporte({ token, correo }) {
    const personas = await this.cliente.obtenerPersonas(token);
    const ordenadas = [...personas].sort((a, b) => `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`, 'es'));
    const fecha = new Date();

    let buffer;
    try {
      buffer = await GeneradorFactory.crear('pdf').generar({ personas: ordenadas, correo, fecha });
    } catch (error) {
      if (error instanceof AppError) throw error;
      console.error('[PDF]', error);
      throw new AppError(500, 'No se pudo generar el reporte');
    }

    const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(fecha); // AAAA-MM-DD
    return { buffer, nombreArchivo: `reporte_personas_${dia}.pdf` };
  }
}
