import { Router } from 'express';
import { listSurveys, submitSurvey } from '../controllers/SurveyController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/', submitSurvey);
router.get('/', authMiddleware, listSurveys);

export default router;
