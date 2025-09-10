import { Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../../middleware/auth';

const prisma = new PrismaClient();

// Validation schemas
const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color format').optional(),
});

const updateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').optional(),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color format').optional(),
});

// Predefined colors for categories
const defaultColors = [
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#10b981', // Green
  '#f59e0b', // Yellow
  '#8b5cf6', // Purple
  '#f97316', // Orange
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#ec4899', // Pink
  '#6b7280', // Gray
];

export const categoryController = {
  // Get all categories for authenticated user
  getCategories: async (req: AuthRequest, res: Response) => {
    try {
      const categories = await prisma.category.findMany({
        where: { userId: req.user!.id },
        include: {
          _count: {
            select: { 
              tasks: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      // Add additional stats for each category
      const categoriesWithStats = await Promise.all(
        categories.map(async (category) => {
          const totalDuration = await prisma.timeEntry.aggregate({
            where: {
              task: {
                categoryId: category.id,
                userId: req.user!.id,
              },
              endTime: { not: null },
            },
            _sum: {
              duration: true,
            },
          });

          const activeTasks = await prisma.task.count({
            where: {
              categoryId: category.id,
              userId: req.user!.id,
              isRunning: true,
            },
          });

          return {
            ...category,
            totalDuration: totalDuration._sum.duration || 0,
            activeTasks,
          };
        })
      );

      res.json(categoriesWithStats);
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get single category
  getCategory: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const category = await prisma.category.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
        include: {
          tasks: {
            select: {
              id: true,
              title: true,
              description: true,
              isRunning: true,
              totalDuration: true,
              createdAt: true,
              updatedAt: true,
            },
            orderBy: { updatedAt: 'desc' },
          },
          _count: {
            select: { tasks: true },
          },
        },
      });

      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }

      // Calculate total duration for this category
      const totalDuration = await prisma.timeEntry.aggregate({
        where: {
          task: {
            categoryId: id,
            userId: req.user!.id,
          },
          endTime: { not: null },
        },
        _sum: {
          duration: true,
        },
      });

      res.json({
        ...category,
        totalDuration: totalDuration._sum.duration || 0,
      });
    } catch (error) {
      console.error('Get category error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Create new category
  createCategory: async (req: AuthRequest, res: Response) => {
    try {
      const data = createCategorySchema.parse(req.body);

      // Check for duplicate name
      const existingCategory = await prisma.category.findFirst({
        where: {
          userId: req.user!.id,
          name: data.name,
        },
      });

      if (existingCategory) {
        return res.status(400).json({ message: 'Category name already exists' });
      }

      // Assign default color if not provided
      const userCategoriesCount = await prisma.category.count({
        where: { userId: req.user!.id },
      });

      const assignedColor = data.color || defaultColors[userCategoriesCount % defaultColors.length];

      const category = await prisma.category.create({
        data: {
          ...data,
          color: assignedColor,
          userId: req.user!.id,
        },
        include: {
          _count: {
            select: { tasks: true },
          },
        },
      });

      res.status(201).json({
        ...category,
        totalDuration: 0,
        activeTasks: 0,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Validation error',
          errors: error.errors 
        });
      }
      
      console.error('Create category error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Update category
  updateCategory: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = updateCategorySchema.parse(req.body);

      const category = await prisma.category.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
      });

      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }

      // Check for duplicate name if name is being updated
      if (data.name && data.name !== category.name) {
        const existingCategory = await prisma.category.findFirst({
          where: {
            userId: req.user!.id,
            name: data.name,
            id: { not: id },
          },
        });

        if (existingCategory) {
          return res.status(400).json({ message: 'Category name already exists' });
        }
      }

      const updatedCategory = await prisma.category.update({
        where: { id },
        data,
        include: {
          _count: {
            select: { tasks: true },
          },
        },
      });

      // Get additional stats
      const totalDuration = await prisma.timeEntry.aggregate({
        where: {
          task: {
            categoryId: id,
            userId: req.user!.id,
          },
          endTime: { not: null },
        },
        _sum: {
          duration: true,
        },
      });

      const activeTasks = await prisma.task.count({
        where: {
          categoryId: id,
          userId: req.user!.id,
          isRunning: true,
        },
      });

      res.json({
        ...updatedCategory,
        totalDuration: totalDuration._sum.duration || 0,
        activeTasks,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Validation error',
          errors: error.errors 
        });
      }
      
      console.error('Update category error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Delete category
  deleteCategory: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const category = await prisma.category.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
        include: {
          tasks: true,
        },
      });

      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }

      // Check if category has tasks
      if (category.tasks.length > 0) {
        return res.status(400).json({ 
          message: 'Cannot delete category with existing tasks. Please move or delete the tasks first.' 
        });
      }

      await prisma.category.delete({
        where: { id },
      });

      res.json({ message: 'Category deleted successfully' });
    } catch (error) {
      console.error('Delete category error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get available colors
  getAvailableColors: async (req: AuthRequest, res: Response) => {
    try {
      res.json({ colors: defaultColors });
    } catch (error) {
      console.error('Get colors error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },
};
