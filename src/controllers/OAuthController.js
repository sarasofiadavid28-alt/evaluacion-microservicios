import { OAuthService } from '../services/OAuthService.js';
import { manejar } from '../utils/manejar.js';
import { requerida } from '../utils/entorno.js';

const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function direccionApp(parametros) {
  const url = new URL(requerida('APP_REDIRECT_URL'));
  for (const [k, v] of Object.entries(parametros)) url.searchParams.set(k, v);
  return url.toString();
}

export const OAuthController = {
  iniciar: (proveedor) => manejar(async (req, res) => res.redirect(await OAuthService.iniciar(proveedor))),

  callback: (proveedor) =>
    manejar(async (req, res) => {
      const resultado = await OAuthService.callback(proveedor, req.query);
      res.redirect(direccionApp(resultado)); // ?codigo=... o ?error=...
    }),

  token: manejar(async (req, res) => res.json(await OAuthService.canjear(req.body?.codigo))),

  // Página para probar el flujo desde el navegador, sin la app móvil
  resultado: manejar(async (req, res) => {
    const { codigo, error } = req.query;
    const cuerpo = error
      ? `<h1>No se pudo iniciar sesión</h1><p>${escapar(error)}</p>`
      : codigo
        ? `<h1>Ingreso correcto</h1><p>Código de un solo uso (válido 5 minutos):</p><pre>${escapar(codigo)}</pre>
           <p>Cámbialo por el token con <code>POST /api/auth/oauth/token</code> y el cuerpo <code>{"codigo": "..."}</code>.</p>`
        : '<h1>No se recibió ningún código</h1>';
    res.status(error || codigo ? 200 : 400).type('html').send(
      `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
       <title>Resultado OAuth</title><body style="font-family:sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem">${cuerpo}</body></html>`
    );
  })
};
