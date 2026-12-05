import { ReporteFacade } from '../services/ReporteFacade.js';
import { manejar } from '../utils/manejar.js';

const facade = new ReporteFacade();

export const ReporteController = {
  personas: manejar(async (req, res) => {
    const token = req.headers.authorization.split(' ')[1];
    const { buffer, nombreArchivo } = await facade.generarReporte({ token, correo: req.cuenta.correo });
    res
      .status(200)
      .set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${nombreArchivo}"`, 'Content-Length': buffer.length })
      .end(buffer);
  })
};
