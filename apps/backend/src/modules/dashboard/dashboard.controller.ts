import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../../middleware/auth';
import { startOfDay, startOfWeek, startOfMonth, subDays, differenceInDays } from 'date-fns';

const prisma = new PrismaClient();

interface DashboardData {
  totalToday: number;
  totalThisWeek: number;
  totalThisMonth: number;
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    color: string;
    totalTime: number;
  }>;
  dailyActivity: Array<{
    date: string;
    totalTime: number;
  }>;
  topTasks: Array<{
    taskId: string;
    title: string;
    totalTime: number;
  }>;
  productivityScore: number;
  averageSessionTime: number;
  totalActiveDays: number;
  currentStreak: number;
  longestStreak: number;
}

export const dashboardController = {
  getDashboard: async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      
      // Calculate time periods
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7)); // Start of week (Monday)
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Get all time entries for the user with task and category data
      const timeEntries = await prisma.timeEntry.findMany({
        where: {
          task: { userId },
          endTime: { not: null },
          duration: { not: null }
        },
        include: {
          task: {
            include: {
              category: true
            }
          }
        },
        orderBy: { startTime: 'desc' }
      });

      // Calculate totals for different periods (in minutes)
      const totalToday = timeEntries
        .filter(entry => new Date(entry.startTime) >= today)
        .reduce((sum, entry) => sum + (entry.duration || 0), 0);

      const totalThisWeek = timeEntries
        .filter(entry => new Date(entry.startTime) >= weekStart)
        .reduce((sum, entry) => sum + (entry.duration || 0), 0);

      const totalThisMonth = timeEntries
        .filter(entry => new Date(entry.startTime) >= monthStart)
        .reduce((sum, entry) => sum + (entry.duration || 0), 0);

      // Category breakdown
      const categoryMap = new Map<string, { totalTime: number; color: string; categoryId: string }>();
      
      timeEntries.forEach(entry => {
        const category = entry.task.category;
        const categoryId = category?.id || 'uncategorized';
        const categoryName = category?.name || 'Uncategorized';
        const color = category?.color || '#6B7280';
        const duration = entry.duration || 0;
        
        if (categoryMap.has(categoryId)) {
          categoryMap.get(categoryId)!.totalTime += duration;
        } else {
          categoryMap.set(categoryId, {
            totalTime: duration,
            color,
            categoryId
          });
        }
      });

      const categoryBreakdown = Array.from(categoryMap.entries())
        .map(([categoryId, data]) => ({
          categoryId,
          categoryName: categoryId === 'uncategorized' ? 'Uncategorized' : 
            timeEntries.find(e => e.task.category?.id === categoryId)?.task.category?.name || 'Unknown',
          color: data.color,
          totalTime: data.totalTime
        }))
        .filter(cat => cat.totalTime > 0)
        .sort((a, b) => b.totalTime - a.totalTime);

      // Daily activity for last 7 days
      const dailyActivity = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const nextDay = new Date(date);
        nextDay.setDate(date.getDate() + 1);

        const dayTotal = timeEntries
          .filter(entry => {
            const entryDate = new Date(entry.startTime);
            return entryDate >= date && entryDate < nextDay;
          })
          .reduce((sum, entry) => sum + (entry.duration || 0), 0);

        dailyActivity.push({
          date: date.toISOString().split('T')[0],
          totalTime: dayTotal
        });
      }

      // Top tasks by total duration
      const taskMap = new Map<string, { totalTime: number; title: string }>();
      
      timeEntries.forEach(entry => {
        const taskId = entry.task.id;
        const duration = entry.duration || 0;
        
        if (taskMap.has(taskId)) {
          taskMap.get(taskId)!.totalTime += duration;
        } else {
          taskMap.set(taskId, {
            totalTime: duration,
            title: entry.task.title
          });
        }
      });

      const topTasks = Array.from(taskMap.entries())
        .map(([taskId, data]) => ({
          taskId,
          title: data.title,
          totalTime: data.totalTime
        }))
        .sort((a, b) => b.totalTime - a.totalTime)
        .slice(0, 3);

      // Enhanced productivity metrics
      
      // 1. Productivity Score (0-100 based on consistency and volume)
      const weeklyGoal = 2400; // 40 hours per week in minutes
      const weeklyProgress = Math.min(totalThisWeek / weeklyGoal, 1);
      const consistencyScore = dailyActivity.filter(day => day.totalTime > 0).length / 7;
      const productivityScore = Math.round((weeklyProgress * 0.6 + consistencyScore * 0.4) * 100);

      // 2. Average Session Time
      const averageSessionTime = timeEntries.length > 0 
        ? Math.round(timeEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / timeEntries.length)
        : 0;

      // 3. Total Active Days (days with any time tracking)
      const uniqueDays = new Set(
        timeEntries.map(entry => new Date(entry.startTime).toDateString())
      );
      const totalActiveDays = uniqueDays.size;

      // 4. Current Streak (consecutive days with time tracking)
      let currentStreak = 0;
      const sortedDays = Array.from(uniqueDays)
        .map(day => new Date(day))
        .sort((a, b) => b.getTime() - a.getTime());

      if (sortedDays.length > 0) {
        const todayStr = today.toDateString();
        const yesterdayStr = new Date(today.getTime() - 24 * 60 * 60 * 1000).toDateString();
        
        // Check if today or yesterday has activity
        if (sortedDays[0].toDateString() === todayStr || sortedDays[0].toDateString() === yesterdayStr) {
          let streakDate = sortedDays[0].toDateString() === todayStr ? today : new Date(today.getTime() - 24 * 60 * 60 * 1000);
          
          for (const day of sortedDays) {
            if (day.toDateString() === streakDate.toDateString()) {
              currentStreak++;
              streakDate = new Date(streakDate.getTime() - 24 * 60 * 60 * 1000);
            } else {
              break;
            }
          }
        }
      }

      // 5. Longest Streak
      let longestStreak = 0;
      let tempStreak = 0;
      const allDaysSet = new Set(timeEntries.map(entry => new Date(entry.startTime).toDateString()));
      const allDays = Array.from(allDaysSet).sort();
      
      for (let i = 0; i < allDays.length; i++) {
        if (i === 0) {
          tempStreak = 1;
        } else {
          const prevDate = new Date(allDays[i - 1]);
          const currDate = new Date(allDays[i]);
          const dayDiff = (currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000);
          
          if (dayDiff === 1) {
            tempStreak++;
          } else {
            longestStreak = Math.max(longestStreak, tempStreak);
            tempStreak = 1;
          }
        }
      }
      longestStreak = Math.max(longestStreak, tempStreak);

      const dashboardData: DashboardData = {
        totalToday,
        totalThisWeek,
        totalThisMonth,
        categoryBreakdown,
        dailyActivity,
        topTasks,
        productivityScore,
        averageSessionTime,
        totalActiveDays,
        currentStreak,
        longestStreak
      };

      res.json(dashboardData);
    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};
