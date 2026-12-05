import express from 'express';
import cors from 'cors';
import rutas from './routes/index.js';
import { registrarSuscriptores } from './eventos/suscriptores.js';
import { manejadorErrores, noEncontrada } from './middleware/errorHandler.js';

registrarSuscriptores();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*' }));
app.use(express.json());

app.get('/', (req, res) => res.json({ servicio: 'srv-autenticacion', estado: 'activo' }));
app.use('/api/auth', rutas);

app.use(noEncontrada);
app.use(manejadorErrores);

export default app;
