import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware';
import { requireAdmin } from './admin.middleware';
import { adminController } from './admin.controller';

const router = Router();

// Apply authentication and admin middleware to all routes
router.use(requireAuth);
router.use(requireAdmin);

// Admin routes
router.get('/users', adminController.getAllUsers);
router.get('/reports', adminController.getGlobalReports);
router.put('/users/:userId/role', adminController.updateUserRole);

export default router;
