import { Router } from 'express';
import { chartsController } from './charts.controller';
import { authenticateToken } from '../../middleware/auth';

const router = Router();

// All chart routes require authentication
router.use(authenticateToken);

// Health metrics endpoints
router.get('/health-metrics/:userId', chartsController.getHealthMetrics);
router.get('/time-tracking/:userId', chartsController.getTimeTracking);
router.get('/activity-distribution/:userId', chartsController.getActivityDistribution);
router.get('/daily-progress/:userId', chartsController.getDailyProgress);
router.get('/live-stats/:userId', chartsController.getLiveStats);

export default router;
