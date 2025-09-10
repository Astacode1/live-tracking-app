import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../auth/auth.middleware';
import { PrismaClient } from '@prisma/client';
import { startOfToday, startOfWeek, startOfMonth, format } from 'date-fns';

const prisma = new PrismaClient();

export const adminController = {
  // Get all users with basic stats
  async getAllUsers(req: AuthenticatedRequest, res: Response) {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              tasks: true,
              categories: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      // Get time tracking stats for each user
      const usersWithStats = await Promise.all(
        users.map(async (user) => {
          const timeEntries = await prisma.timeEntry.findMany({
            where: {
              task: {
                userId: user.id
              }
            },
            select: {
              duration: true,
              createdAt: true
            }
          });

          const totalTime = timeEntries.reduce((sum, entry) => sum + entry.duration, 0);
          const today = startOfToday();
          const thisWeek = startOfWeek(today);
          const thisMonth = startOfMonth(today);

          const todayTime = timeEntries
            .filter(entry => entry.createdAt >= today)
            .reduce((sum, entry) => sum + entry.duration, 0);

          const weekTime = timeEntries
            .filter(entry => entry.createdAt >= thisWeek)
            .reduce((sum, entry) => sum + entry.duration, 0);

          const monthTime = timeEntries
            .filter(entry => entry.createdAt >= thisMonth)
            .reduce((sum, entry) => sum + entry.duration, 0);

          return {
            ...user,
            stats: {
              totalTime,
              todayTime,
              weekTime,
              monthTime,
              timeEntries: timeEntries.length
            }
          };
        })
      );

      res.json({
        users: usersWithStats,
        summary: {
          totalUsers: users.length,
          adminUsers: users.filter(u => u.role === 'admin').length,
          regularUsers: users.filter(u => u.role === 'user').length
        }
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  },

  // Get global productivity reports
  async getGlobalReports(req: AuthenticatedRequest, res: Response) {
    try {
      const now = new Date();
      const today = startOfToday();
      const thisWeek = startOfWeek(today);
      const thisMonth = startOfMonth(today);

      // Total users and tasks
      const totalUsers = await prisma.user.count();
      const totalTasks = await prisma.task.count();
      const totalCategories = await prisma.category.count();

      // Time tracking aggregates
      const allTimeEntries = await prisma.timeEntry.findMany({
        select: {
          duration: true,
          createdAt: true,
          task: {
            select: {
              title: true,
              category: {
                select: {
                  name: true,
                  color: true
                }
              },
              user: {
                select: {
                  name: true
                }
              }
            }
          }
        }
      });

      const totalTime = allTimeEntries.reduce((sum, entry) => sum + entry.duration, 0);

      const todayTime = allTimeEntries
        .filter(entry => entry.createdAt >= today)
        .reduce((sum, entry) => sum + entry.duration, 0);

      const weekTime = allTimeEntries
        .filter(entry => entry.createdAt >= thisWeek)
        .reduce((sum, entry) => sum + entry.duration, 0);

      const monthTime = allTimeEntries
        .filter(entry => entry.createdAt >= thisMonth)
        .reduce((sum, entry) => sum + entry.duration, 0);

      // Category breakdown
      const categoryStats = allTimeEntries.reduce((acc, entry) => {
        const categoryName = entry.task.category?.name || 'Uncategorized';
        if (!acc[categoryName]) {
          acc[categoryName] = {
            name: categoryName,
            color: entry.task.category?.color || '#64748b',
            totalTime: 0,
            entryCount: 0
          };
        }
        acc[categoryName].totalTime += entry.duration;
        acc[categoryName].entryCount += 1;
        return acc;
      }, {} as Record<string, any>);

      // Most active users
      const userStats = allTimeEntries.reduce((acc, entry) => {
        const userName = entry.task.user.name;
        if (!acc[userName]) {
          acc[userName] = {
            name: userName,
            totalTime: 0,
            entryCount: 0
          };
        }
        acc[userName].totalTime += entry.duration;
        acc[userName].entryCount += 1;
        return acc;
      }, {} as Record<string, any>);

      const topUsers = Object.values(userStats)
        .sort((a: any, b: any) => b.totalTime - a.totalTime)
        .slice(0, 10);

      // Recent activity (last 7 days)
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.setHours(0, 0, 0, 0));
        const dayEnd = new Date(date.setHours(23, 59, 59, 999));

        const dayTime = allTimeEntries
          .filter(entry => entry.createdAt >= dayStart && entry.createdAt <= dayEnd)
          .reduce((sum, entry) => sum + entry.duration, 0);

        last7Days.push({
          date: format(dayStart, 'yyyy-MM-dd'),
          totalTime: dayTime,
          formatted: format(dayStart, 'MMM dd')
        });
      }

      res.json({
        summary: {
          totalUsers,
          totalTasks,
          totalCategories,
          totalTime,
          todayTime,
          weekTime,
          monthTime,
          totalEntries: allTimeEntries.length
        },
        categoryBreakdown: Object.values(categoryStats),
        topUsers,
        weeklyActivity: last7Days,
        averages: {
          timePerUser: totalUsers > 0 ? Math.round(totalTime / totalUsers) : 0,
          timePerTask: totalTasks > 0 ? Math.round(totalTime / totalTasks) : 0,
          entriesPerUser: totalUsers > 0 ? Math.round(allTimeEntries.length / totalUsers) : 0
        }
      });
    } catch (error) {
      console.error('Error fetching global reports:', error);
      res.status(500).json({ error: 'Failed to fetch global reports' });
    }
  },

  // Update user role (promote/demote admin)
  async updateUserRole(req: AuthenticatedRequest, res: Response) {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({ error: 'Invalid role. Must be "user" or "admin"' });
      }

      // Prevent demoting the last admin
      if (role === 'user') {
        const adminCount = await prisma.user.count({
          where: { role: 'admin' }
        });
        
        const targetUser = await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true }
        });

        if (adminCount === 1 && targetUser?.role === 'admin') {
          return res.status(400).json({ 
            error: 'Cannot demote the last admin user' 
          });
        }
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { role },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true
        }
      });

      res.json(updatedUser);
    } catch (error) {
      console.error('Error updating user role:', error);
      res.status(500).json({ error: 'Failed to update user role' });
    }
  }
};
