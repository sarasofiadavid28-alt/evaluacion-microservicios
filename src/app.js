import express from 'express';
import cors from 'cors';
import rutas from './routes/index.js';
import { verificarToken } from './middleware/auth.js';
import { manejadorErrores, noEncontrada } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*', exposedHeaders: ['Content-Disposition'] }));
app.use(express.json());

app.get('/', (req, res) => res.json({ servicio: 'srv-reportes', estado: 'activo' }));
app.use('/api', verificarToken, rutas);

app.use(noEncontrada);
app.use(manejadorErrores);

export default app;
