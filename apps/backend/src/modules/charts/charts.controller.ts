import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

const prisma = new PrismaClient();

export const chartsController = {
  // Get health metrics data for charts
  getHealthMetrics: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { days = 7 } = req.query;
      
      const daysCount = parseInt(days as string);
      const startDate = startOfDay(subDays(new Date(), daysCount - 1));
      
      // Get time entries grouped by date and project
      const timeEntries = await prisma.timeEntry.findMany({
        where: {
          userId,
          createdAt: {
            gte: startDate
          }
        },
        include: {
          project: true,
          task: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      // Group data by date and calculate health metrics
      const healthMetrics = [];
      for (let i = daysCount - 1; i >= 0; i--) {
        const currentDate = subDays(new Date(), i);
        const dateString = format(currentDate, 'yyyy-MM-dd');
        
        const dayEntries = timeEntries.filter(entry =>
          format(entry.createdAt, 'yyyy-MM-dd') === dateString
        );

        // Calculate health metrics for the day
        const exerciseTime = dayEntries
          .filter(entry => entry.project.name === 'Exercise & Fitness')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60; // Convert to minutes

        const medicationTime = dayEntries
          .filter(entry => entry.project.name === 'Medication Management')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const monitoringTime = dayEntries
          .filter(entry => entry.project.name === 'Blood Sugar Monitoring')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        // Simulate some health metrics (in real app, these would come from actual health data)
        const bloodSugar = 120 + Math.random() * 60; // Mock blood sugar data
        const insulinDoses = dayEntries
          .filter(entry => entry.task?.title.includes('Insulin'))
          .length;

        healthMetrics.push({
          date: dateString,
          bloodSugar: Math.round(bloodSugar),
          insulinDoses,
          exerciseMinutes: Math.round(exerciseTime),
          medicationMinutes: Math.round(medicationTime),
          monitoringMinutes: Math.round(monitoringTime)
        });
      }

      res.json(healthMetrics);
    } catch (error) {
      console.error('Health metrics error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get time tracking data for charts
  getTimeTracking: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { days = 7 } = req.query;
      
      const daysCount = parseInt(days as string);
      const startDate = startOfDay(subDays(new Date(), daysCount - 1));
      
      const timeEntries = await prisma.timeEntry.findMany({
        where: {
          userId,
          createdAt: {
            gte: startDate
          }
        },
        include: {
          project: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      // Group by date and project
      const timeTrackingData = [];
      for (let i = daysCount - 1; i >= 0; i--) {
        const currentDate = subDays(new Date(), i);
        const dateString = format(currentDate, 'yyyy-MM-dd');
        
        const dayEntries = timeEntries.filter(entry =>
          format(entry.createdAt, 'yyyy-MM-dd') === dateString
        );

        const exerciseTime = dayEntries
          .filter(entry => entry.project.name === 'Exercise & Fitness')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const medicationTime = dayEntries
          .filter(entry => entry.project.name === 'Medication Management')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const monitoringTime = dayEntries
          .filter(entry => entry.project.name === 'Blood Sugar Monitoring')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const mealPrepTime = dayEntries
          .filter(entry => entry.project.name === 'Meal Planning')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const appointmentTime = dayEntries
          .filter(entry => entry.project.name === 'Medical Appointments')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const educationTime = dayEntries
          .filter(entry => entry.project.name === 'Diabetes Education')
          .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const totalTime = exerciseTime + medicationTime + monitoringTime + 
                         mealPrepTime + appointmentTime + educationTime;

        timeTrackingData.push({
          date: dateString,
          exerciseTime: Math.round(exerciseTime),
          medicationTime: Math.round(medicationTime),
          monitoringTime: Math.round(monitoringTime),
          mealPrepTime: Math.round(mealPrepTime),
          appointmentTime: Math.round(appointmentTime),
          educationTime: Math.round(educationTime),
          totalTime: Math.round(totalTime)
        });
      }

      res.json(timeTrackingData);
    } catch (error) {
      console.error('Time tracking error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get activity distribution for pie chart
  getActivityDistribution: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { days = 7 } = req.query;
      
      const daysCount = parseInt(days as string);
      const startDate = startOfDay(subDays(new Date(), daysCount - 1));
      
      const timeEntries = await prisma.timeEntry.findMany({
        where: {
          userId,
          createdAt: {
            gte: startDate
          }
        },
        include: {
          project: true
        }
      });

      // Group by project and sum durations
      const projectTotals = timeEntries.reduce((acc, entry) => {
        const projectName = entry.project.name;
        if (!acc[projectName]) {
          acc[projectName] = {
            name: projectName,
            value: 0,
            color: entry.project.color
          };
        }
        acc[projectName].value += (entry.duration || 0) / 60; // Convert to minutes
        return acc;
      }, {} as Record<string, { name: string; value: number; color: string }>);

      const activityData = Object.values(projectTotals).map(project => ({
        ...project,
        value: Math.round(project.value)
      }));

      res.json(activityData);
    } catch (error) {
      console.error('Activity distribution error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get daily progress for today
  getDailyProgress: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const today = new Date();
      const startOfToday = startOfDay(today);
      const endOfToday = endOfDay(today);

      // Get today's entries
      const todayEntries = await prisma.timeEntry.findMany({
        where: {
          userId,
          createdAt: {
            gte: startOfToday,
            lte: endOfToday
          }
        },
        include: {
          project: true,
          task: true
        }
      });

      // Calculate progress metrics
      const exerciseMinutes = todayEntries
        .filter(entry => entry.project.name === 'Exercise & Fitness')
        .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

      const bloodSugarChecks = todayEntries
        .filter(entry => entry.project.name === 'Blood Sugar Monitoring')
        .length;

      const medicationDoses = todayEntries
        .filter(entry => entry.project.name === 'Medication Management')
        .length;

      // Mock current blood sugar (in real app, this would come from a glucose meter)
      const currentBloodSugar = 120 + Math.random() * 60;

      const progress = {
        exerciseMinutes: Math.round(exerciseMinutes),
        bloodSugarChecks,
        medicationDoses,
        currentBloodSugar: Math.round(currentBloodSugar),
        totalTimeToday: Math.round(
          todayEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60
        )
      };

      res.json(progress);
    } catch (error) {
      console.error('Daily progress error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  // Get real-time stats for live dashboard
  getLiveStats: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const today = new Date();
      const startOfToday = startOfDay(today);

      // Get today's data
      const todayEntries = await prisma.timeEntry.findMany({
        where: {
          userId,
          createdAt: {
            gte: startOfToday
          }
        },
        include: {
          project: true,
          task: true
        }
      });

      // Get recent activities (last 5)
      const recentActivities = await prisma.timeEntry.findMany({
        where: { userId },
        include: {
          project: true,
          task: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      });

      const stats = {
        todayTotal: Math.round(
          todayEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60
        ),
        exerciseToday: Math.round(
          todayEntries
            .filter(entry => entry.project.name === 'Exercise & Fitness')
            .reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60
        ),
        medicationCount: todayEntries
          .filter(entry => entry.project.name === 'Medication Management')
          .length,
        monitoringCount: todayEntries
          .filter(entry => entry.project.name === 'Blood Sugar Monitoring')
          .length,
        recentActivities: recentActivities.map(entry => ({
          id: entry.id,
          description: entry.description,
          projectName: entry.project.name,
          taskTitle: entry.task?.title,
          duration: Math.round((entry.duration || 0) / 60),
          createdAt: entry.createdAt
        }))
      };

      res.json(stats);
    } catch (error) {
      console.error('Live stats error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};
