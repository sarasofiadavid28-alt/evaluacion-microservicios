import { Router } from 'express';
import { ReporteController } from '../controllers/ReporteController.js';

const router = Router();
router.get('/reportes/personas', ReporteController.personas);
export default router;
