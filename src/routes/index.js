import { Router } from 'express';
import { AuthController as A } from '../controllers/AuthController.js';
import { OAuthController as O } from '../controllers/OAuthController.js';
import { verificarToken } from '../middleware/auth.js';

const router = Router();

router.post('/registro', A.registro);
router.post('/verificar', A.verificar);
router.post('/reenviar-verificacion', A.reenviar);
router.post('/login', A.login);

router.get('/google', O.iniciar('google'));
router.get('/google/callback', O.callback('google'));
router.get('/facebook', O.iniciar('facebook'));
router.get('/facebook/callback', O.callback('facebook'));
router.post('/oauth/token', O.token);
router.get('/oauth/resultado', O.resultado);

router.get('/perfil', verificarToken, A.perfil);

export default router;
