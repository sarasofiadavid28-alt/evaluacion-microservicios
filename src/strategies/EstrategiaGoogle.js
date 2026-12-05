import { EstrategiaProveedor } from './EstrategiaProveedor.js';
import { GoogleAdapter } from '../adapters/PerfilAdapters.js';
import { requerida } from '../utils/entorno.js';

// Estrategia 2: Google (scopes mínimos: openid email profile)
export class EstrategiaGoogle extends EstrategiaProveedor {
  nombre = 'google';
  adaptador = GoogleAdapter;

  urlAutorizacion(state) {
    const url = new URL(process.env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: requerida('GOOGLE_CLIENT_ID'),
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account'
    });
    return url.toString();
  }

  async intercambiarCodigo(code) {
    const datos = await this.llamar(
      process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: requerida('GOOGLE_CLIENT_ID'),
          client_secret: requerida('GOOGLE_CLIENT_SECRET'),
          redirect_uri: this.redirectUri,
          grant_type: 'authorization_code'
        })
      },
      'Google no aceptó el código de autorización'
    );
    return datos.access_token;
  }

  obtenerPerfil(accessToken) {
    return this.llamar(
      process.env.GOOGLE_USERINFO_URL || 'https://openidconnect.googleapis.com/v1/userinfo',
      { headers: { Authorization: `Bearer ${accessToken}` } },
      'No se pudo obtener el perfil de Google'
    );
  }
}
