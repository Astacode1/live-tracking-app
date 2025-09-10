import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { reportsController } from './reports.controller';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   GET /api/reports/csv
 * @desc    Export user's task data as CSV file
 * @access  Private
 */
router.get('/csv', reportsController.exportCSV);

/**
 * @route   GET /api/reports/pdf
 * @desc    Export user's time tracking report as PDF
 * @access  Private
 */
router.get('/pdf', reportsController.exportPDF);

export { router as reportsRoutes };
