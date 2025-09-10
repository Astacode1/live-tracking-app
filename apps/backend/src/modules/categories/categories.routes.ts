import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { categoryController } from './categories.controller';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/categories - Get all categories
router.get('/', categoryController.getCategories);

// POST /api/categories - Create new category
router.post('/', categoryController.createCategory);

// GET /api/categories/colors - Get available colors
router.get('/colors', categoryController.getAvailableColors);

// GET /api/categories/:id - Get single category
router.get('/:id', categoryController.getCategory);

// PUT /api/categories/:id - Update category
router.put('/:id', categoryController.updateCategory);

// DELETE /api/categories/:id - Delete category
router.delete('/:id', categoryController.deleteCategory);

export { router as categoryRoutes };
