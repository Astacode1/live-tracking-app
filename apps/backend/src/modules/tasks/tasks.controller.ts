import { Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../../middleware/auth';

const prisma = new PrismaClient();

// Validation schemas
const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  categoryId: z.string().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
});

const filterTasksSchema = z.object({
  categoryId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().optional(),
});

export const taskController = {
  // Get all tasks for authenticated user with filters
  getTasks: async (req: AuthRequest, res: Response) => {
    try {
      const { categoryId, startDate, endDate, search } = filterTasksSchema.parse(req.query);
      
      const whereClause: any = {
        userId: req.user!.id,
      };

      // Apply filters
      if (categoryId) {
        whereClause.categoryId = categoryId;
      }

      if (search) {
        whereClause.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (startDate || endDate) {
        whereClause.createdAt = {};
        if (startDate) {
          whereClause.createdAt.gte = new Date(startDate);
        }
        if (endDate) {
          whereClause.createdAt.lte = new Date(endDate);
        }
      }

      const tasks = await prisma.task.findMany({
        where: whereClause,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          timeEntries: {
            select: {
              id: true,
              startTime: true,
              endTime: true,
              duration: true,
              description: true,
            },
            orderBy: { startTime: 'desc' },
          },
          _count: {
            select: { timeEntries: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
      });

      // Calculate total duration for each task
      const tasksWithDuration = tasks.map(task => ({
        ...task,
        totalDurationCalculated: task.timeEntries.reduce((total, entry) => {
          if (entry.duration) {
            return total + entry.duration;
          }
          // If entry is still running, calculate current duration
          if (!entry.endTime) {
            const now = new Date();
            const startTime = new Date(entry.startTime);
            return total + Math.floor((now.getTime() - startTime.getTime()) / 1000);
          }
          return total;
        }, 0),
      }));

      res.json(tasksWithDuration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid query parameters',
          errors: error.errors 
        });
      }
      
      console.error('Get tasks error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Create new task
  createTask: async (req: AuthRequest, res: Response) => {
    try {
      const data = createTaskSchema.parse(req.body);

      // Validate category exists and belongs to user
      if (data.categoryId) {
        const category = await prisma.category.findFirst({
          where: {
            id: data.categoryId,
            userId: req.user!.id,
          },
        });

        if (!category) {
          return res.status(400).json({ message: 'Invalid category' });
        }
      }

      const task = await prisma.task.create({
        data: {
          ...data,
          userId: req.user!.id,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          timeEntries: true,
          _count: {
            select: { timeEntries: true },
          },
        },
      });

      res.status(201).json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Validation error',
          errors: error.errors 
        });
      }
      
      console.error('Create task error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get single task
  getTask: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const task = await prisma.task.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          timeEntries: {
            select: {
              id: true,
              startTime: true,
              endTime: true,
              duration: true,
              description: true,
            },
            orderBy: { startTime: 'desc' },
          },
          _count: {
            select: { timeEntries: true },
          },
        },
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      res.json(task);
    } catch (error) {
      console.error('Get task error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Update task
  updateTask: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const data = updateTaskSchema.parse(req.body);

      const task = await prisma.task.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Validate category exists and belongs to user
      if (data.categoryId) {
        const category = await prisma.category.findFirst({
          where: {
            id: data.categoryId,
            userId: req.user!.id,
          },
        });

        if (!category) {
          return res.status(400).json({ message: 'Invalid category' });
        }
      }

      const updatedTask = await prisma.task.update({
        where: { id },
        data,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          timeEntries: {
            select: {
              id: true,
              startTime: true,
              endTime: true,
              duration: true,
              description: true,
            },
            orderBy: { startTime: 'desc' },
          },
          _count: {
            select: { timeEntries: true },
          },
        },
      });

      res.json(updatedTask);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Validation error',
          errors: error.errors 
        });
      }
      
      console.error('Update task error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Delete task
  deleteTask: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const task = await prisma.task.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      await prisma.task.delete({
        where: { id },
      });

      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      console.error('Delete task error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Start time tracking for task
  startTask: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const task = await prisma.task.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check if task is already running
      if (task.isRunning) {
        return res.status(400).json({ message: 'Task is already running' });
      }

      // Stop any other running tasks for this user
      await prisma.task.updateMany({
        where: {
          userId: req.user!.id,
          isRunning: true,
        },
        data: {
          isRunning: false,
          currentStartTime: null,
        },
      });

      // Also stop any active time entries
      const activeEntries = await prisma.timeEntry.findMany({
        where: {
          endTime: null,
          task: {
            userId: req.user!.id,
          },
        },
      });

      for (const entry of activeEntries) {
        const now = new Date();
        const duration = Math.floor((now.getTime() - entry.startTime.getTime()) / 1000);
        
        await prisma.timeEntry.update({
          where: { id: entry.id },
          data: {
            endTime: now,
            duration,
          },
        });
      }

      // Start the task
      const now = new Date();
      const updatedTask = await prisma.task.update({
        where: { id },
        data: {
          isRunning: true,
          currentStartTime: now,
        },
        include: {
          category: true,
          timeEntries: true,
        },
      });

      // Create a new time entry
      const timeEntry = await prisma.timeEntry.create({
        data: {
          taskId: id,
          startTime: now,
        },
      });

      res.json({ 
        message: 'Task started successfully',
        task: updatedTask,
        timeEntry 
      });
    } catch (error) {
      console.error('Start task error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Stop time tracking for task
  stopTask: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const task = await prisma.task.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      if (!task.isRunning) {
        return res.status(400).json({ message: 'Task is not running' });
      }

      // Find the active time entry
      const activeEntry = await prisma.timeEntry.findFirst({
        where: {
          taskId: id,
          endTime: null,
        },
      });

      if (!activeEntry) {
        return res.status(400).json({ message: 'No active time entry found' });
      }

      const now = new Date();
      const duration = Math.floor((now.getTime() - activeEntry.startTime.getTime()) / 1000);

      // Update the time entry
      const timeEntry = await prisma.timeEntry.update({
        where: { id: activeEntry.id },
        data: {
          endTime: now,
          duration,
        },
      });

      // Update task status and total duration
      const updatedTask = await prisma.task.update({
        where: { id },
        data: {
          isRunning: false,
          currentStartTime: null,
          totalDuration: task.totalDuration + duration,
        },
        include: {
          category: true,
          timeEntries: true,
        },
      });

      res.json({ 
        message: 'Task stopped successfully',
        task: updatedTask,
        timeEntry,
        duration 
      });
    } catch (error) {
      console.error('Stop task error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get task statistics
  getTaskStats: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;

      const task = await prisma.task.findFirst({
        where: { 
          id,
          userId: req.user!.id,
        },
        include: {
          timeEntries: {
            where: {
              endTime: { not: null },
            },
            select: {
              duration: true,
              startTime: true,
              endTime: true,
            },
          },
        },
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      const completedEntries = task.timeEntries.filter(entry => entry.duration);
      const totalDuration = completedEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
      const sessionCount = completedEntries.length;
      const averageSession = sessionCount > 0 ? Math.floor(totalDuration / sessionCount) : 0;

      // Get daily stats for the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const recentEntries = await prisma.timeEntry.findMany({
        where: {
          taskId: id,
          endTime: { not: null },
          startTime: { gte: sevenDaysAgo },
        },
        select: {
          startTime: true,
          duration: true,
        },
      });

      const dailyStats = recentEntries.reduce((acc, entry) => {
        const date = entry.startTime.toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = 0;
        }
        acc[date] += entry.duration || 0;
        return acc;
      }, {} as Record<string, number>);

      res.json({
        taskId: id,
        totalDuration,
        sessionCount,
        averageSession,
        dailyStats,
        isRunning: task.isRunning,
        currentStartTime: task.currentStartTime,
      });
    } catch (error) {
      console.error('Get task stats error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },
};
