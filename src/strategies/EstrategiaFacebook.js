import { EstrategiaProveedor } from './EstrategiaProveedor.js';
import { FacebookAdapter } from '../adapters/PerfilAdapters.js';
import { requerida } from '../utils/entorno.js';

const VERSION = process.env.FACEBOOK_API_VERSION || 'v21.0';

// Estrategia 3: Facebook (scopes mínimos: email public_profile)
export class EstrategiaFacebook extends EstrategiaProveedor {
  nombre = 'facebook';
  adaptador = FacebookAdapter;

  urlAutorizacion(state) {
    const url = new URL(process.env.FACEBOOK_AUTH_URL || `https://www.facebook.com/${VERSION}/dialog/oauth`);
    url.search = new URLSearchParams({
      client_id: requerida('FACEBOOK_APP_ID'),
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
      state
    });
    return url.toString();
  }

  async intercambiarCodigo(code) {
    const url = new URL(process.env.FACEBOOK_TOKEN_URL || `https://graph.facebook.com/${VERSION}/oauth/access_token`);
    url.search = new URLSearchParams({
      client_id: requerida('FACEBOOK_APP_ID'),
      client_secret: requerida('FACEBOOK_APP_SECRET'),
      redirect_uri: this.redirectUri,
      code
    });
    const datos = await this.llamar(url, {}, 'Facebook no aceptó el código de autorización');
    return datos.access_token;
  }

  obtenerPerfil(accessToken) {
    const url = new URL(process.env.FACEBOOK_PROFILE_URL || 'https://graph.facebook.com/me');
    url.search = new URLSearchParams({ fields: 'id,name,email', access_token: accessToken });
    return this.llamar(url, {}, 'No se pudo obtener el perfil de Facebook');
  }
}
