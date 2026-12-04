import { Router } from 'express';
import { deleteSurvey, listSurveys, submitSurvey } from '../controllers/SurveyController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/', submitSurvey);
router.get('/', authMiddleware, listSurveys);
router.delete('/:id', authMiddleware, deleteSurvey);

export default router;
