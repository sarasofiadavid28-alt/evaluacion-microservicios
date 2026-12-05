import { eventos } from '../utils/Publicador.js';
import { VerificacionService, MINUTOS_CODIGO } from '../services/VerificacionService.js';
import { CorreoService } from '../services/CorreoService.js';

// Observer: "cuenta registrada" y "verificación reenviada" disparan el mismo envío de correo
async function enviarVerificacion({ cuenta }) {
  const codigo = await VerificacionService.emitir(cuenta.id);
  await CorreoService.enviarCodigo({ correo: cuenta.correo, nombre: cuenta.nombre, codigo, minutos: MINUTOS_CODIGO });
}

export function registrarSuscriptores() {
  eventos.suscribir('cuenta.registrada', enviarVerificacion);
  eventos.suscribir('verificacion.reenviada', enviarVerificacion);
}
