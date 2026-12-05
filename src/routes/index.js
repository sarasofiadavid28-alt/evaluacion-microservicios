import { Router } from 'express';
import { UsuarioController as U } from '../controllers/UsuarioController.js';
import { TelefonoController as T } from '../controllers/TelefonoController.js';
import { RedSocialController as R } from '../controllers/RedSocialController.js';
import { PerfilSocialController as P } from '../controllers/PerfilSocialController.js';

const router = Router();

router.get('/usuarios', U.listar);
router.get('/usuarios/completo', U.completo); // debe ir antes de /usuarios/:id
router.get('/usuarios/:id', U.obtener);
router.post('/usuarios', U.crear);
router.put('/usuarios/:id', U.actualizar);
router.delete('/usuarios/:id', U.eliminar);

router.get('/telefonos', T.listar);
router.get('/telefonos/usuario/:usuarioId', T.porUsuario);
router.post('/telefonos', T.crear);
router.put('/telefonos/:id', T.actualizar);
router.delete('/telefonos/:id', T.eliminar);

router.get('/redes-sociales', R.listar);
router.post('/redes-sociales', R.crear);
router.put('/redes-sociales/:id', R.actualizar);
router.delete('/redes-sociales/:id', R.eliminar);

router.get('/perfiles-sociales', P.listar);
router.get('/perfiles-sociales/usuario/:usuarioId', P.porUsuario);
router.post('/perfiles-sociales', P.crear);
router.put('/perfiles-sociales/:redSocialId/:usuarioId', P.actualizar);
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', P.eliminar);

export default router;
