import 'dotenv/config';
import app from './app.js';

const puerto = process.env.PORT || process.env.SERVER_PORT || 3001;

// En Vercel la plataforma gestiona el servidor; en local y en Render se escucha el puerto
if (!process.env.VERCEL) {
  app.listen(puerto, () => console.log(`srv-autenticacion activo en el puerto ${puerto}`));
}

export default app;
