import PDFDocument from 'pdfkit';

const zona = 'America/Bogota';
const fechaHora = (d) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeStyle: 'short', timeZone: zona }).format(d);
const fechaCorta = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') ? iso.split('-').reverse().join('/') : String(iso ?? '—'));

const ANCHO_UTIL = 495; // A4 (595) - márgenes laterales de 50
const GRIS = '#555555';

export class GeneradorPdfPersonas {
  // Devuelve el PDF completo en memoria: si algo falla no se envía nada a medias
  generar({ personas, correo, fecha = new Date() }) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margins: { top: 50, bottom: 60, left: 50, right: 50 }, bufferPages: true, info: { Title: 'Reporte de personal', Author: 'Gestión de Personal' } });
      const partes = [];
      doc.on('data', (p) => partes.push(p));
      doc.on('end', () => resolve(Buffer.concat(partes)));
      doc.on('error', reject);

      try {
        this.#encabezado(doc, personas.length, correo, fecha);
        if (personas.length === 0) {
          doc.moveDown(2).font('Helvetica-Oblique').fontSize(12).fillColor(GRIS).text('No hay personas registradas.', { align: 'center' });
        }
        personas.forEach((p, i) => this.#persona(doc, p, i + 1));
        this.#paginacion(doc);
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  #encabezado(doc, total, correo, fecha) {
    doc.font('Helvetica-Bold').fontSize(20).fillColor('#111111').text('Reporte de personal registrado');
    doc.moveDown(0.4).font('Helvetica').fontSize(10).fillColor(GRIS);
    doc.text(`Generado: ${fechaHora(fecha)} (hora de Colombia)`);
    doc.text(`Solicitado por: ${correo}`);
    doc.font('Helvetica-Bold').fillColor('#111111').text(`Total de personas: ${total}`);
    doc.moveDown(0.6);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(1).strokeColor('#999999').stroke();
    doc.moveDown(0.8);
  }

  #persona(doc, p, numero) {
    const telefonos = (p.telefonos ?? []).map((t) => `${t.numero}  ·  ${t.tipo}  ·  ${t.activo ? 'Activo' : 'Inactivo'}`);
    const perfiles = (p.perfiles ?? []).map((x) => `${x.redSocial}: ${x.urlPerfil}`);
    const lineas = [
      ...(telefonos.length ? telefonos : ['Sin registros']),
      ...(perfiles.length ? perfiles : ['Sin registros'])
    ];

    // Calcula la altura del bloque para no partirlo entre dos páginas
    doc.font('Helvetica').fontSize(10);
    const alto = 18 + 16 + 30 + lineas.reduce((s, l) => s + doc.heightOfString(`• ${l}`, { width: ANCHO_UTIL - 15 }) + 2, 0);
    if (doc.y + alto > doc.page.height - doc.page.margins.bottom) doc.addPage();

    doc.font('Helvetica-Bold').fontSize(12).fillColor('#111111').text(`${numero}. ${p.nombre} ${p.apellido}`, { width: ANCHO_UTIL });
    doc.font('Helvetica').fontSize(10).fillColor(GRIS).text(`Fecha de nacimiento: ${fechaCorta(p.fechaNacimiento)}   ·   Edad: ${p.edad} años   ·   Ciudad: ${p.ciudad}`, { width: ANCHO_UTIL });

    const lista = (titulo, items) => {
      doc.moveDown(0.3).font('Helvetica-Bold').fontSize(10).fillColor('#111111').text(titulo);
      items.forEach((it) => {
        const vacio = it === 'Sin registros';
        doc.font(vacio ? 'Helvetica-Oblique' : 'Helvetica').fontSize(10).fillColor(vacio ? '#888888' : '#222222').text(vacio ? it : `• ${it}`, { indent: 12, width: ANCHO_UTIL - 12 });
      });
    };
    lista('Teléfonos', telefonos.length ? telefonos : ['Sin registros']);
    lista('Perfiles sociales', perfiles.length ? perfiles : ['Sin registros']);
    doc.moveDown(0.7);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).lineWidth(0.5).strokeColor('#dddddd').stroke();
    doc.moveDown(0.7);
  }

  #paginacion(doc) {
    const { start, count } = doc.bufferedPageRange();
    for (let i = start; i < start + count; i++) {
      doc.switchToPage(i);
      const margenInferior = doc.page.margins.bottom;
      doc.page.margins.bottom = 0; // permite escribir en el pie sin generar una página nueva
      doc.font('Helvetica').fontSize(9).fillColor(GRIS).text(`Página ${i + 1} de ${count}`, 50, doc.page.height - 40, { width: ANCHO_UTIL, align: 'center', lineBreak: false });
      doc.page.margins.bottom = margenInferior;
    }
  }
}
