import emailjs from '@emailjs/nodejs';
import { AppError } from '../utils/AppError.js';
import { requerida } from '../utils/entorno.js';

// Patrón Adapter: el resto del sistema pide "enviarCodigo" sin saber que debajo está EmailJS
class CorreoEmailJs {
  async enviarCodigo({ correo, nombre, codigo, minutos }) {
    try {
      await emailjs.send(
        requerida('EMAILJS_SERVICE_ID'),
        requerida('EMAILJS_TEMPLATE_ID'),
        { to_email: correo, to_name: nombre, codigo, minutos: String(minutos), app_name: 'Gestión de Personal' },
        { publicKey: requerida('EMAILJS_PUBLIC_KEY'), privateKey: requerida('EMAILJS_PRIVATE_KEY') }
      );
    } catch (error) {
      console.error('[EmailJS]', error?.status, error?.text ?? error?.message);
      throw new AppError(502, 'No se pudo enviar el correo de verificación. Solicita el reenvío más tarde.');
    }
  }
}

// Solo desarrollo (EMAIL_MODO_PRUEBA=true): no envía nada y muestra el código en la consola del servidor
class CorreoConsola {
  async enviarCodigo({ correo, codigo }) {
    console.log(`[CORREO DE PRUEBA] ${correo} -> código ${codigo}`);
  }
}

export const CorreoService = {
  proveedor() {
    return process.env.EMAIL_MODO_PRUEBA === 'true' ? new CorreoConsola() : new CorreoEmailJs();
  },
  enviarCodigo(datos) {
    return this.proveedor().enviarCodigo(datos);
  }
};
