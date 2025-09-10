import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { taskController } from './tasks.controller';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/tasks - Get all tasks with optional filters
router.get('/', taskController.getTasks);

// POST /api/tasks - Create new task
router.post('/', taskController.createTask);

// GET /api/tasks/:id - Get single task
router.get('/:id', taskController.getTask);

// PUT /api/tasks/:id - Update task
router.put('/:id', taskController.updateTask);

// DELETE /api/tasks/:id - Delete task
router.delete('/:id', taskController.deleteTask);

// POST /api/tasks/:id/start - Start time tracking
router.post('/:id/start', taskController.startTask);

// POST /api/tasks/:id/stop - Stop time tracking
router.post('/:id/stop', taskController.stopTask);

// GET /api/tasks/:id/stats - Get task statistics
router.get('/:id/stats', taskController.getTaskStats);

export { router as taskRoutes };
