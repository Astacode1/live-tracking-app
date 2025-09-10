import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { dashboardController } from './dashboard.controller';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/dashboard
router.get('/', dashboardController.getDashboard);

export { router as dashboardRoutes };
