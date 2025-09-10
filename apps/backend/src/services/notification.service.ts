import * as cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { format, differenceInMinutes } from 'date-fns';

const prisma = new PrismaClient();

interface NotificationSettings {
  breakReminderInterval: number; // minutes
  longTaskWarningThreshold: number; // minutes
  enableBreakReminders: boolean;
  enableLongTaskWarnings: boolean;
}

const defaultSettings: NotificationSettings = {
  breakReminderInterval: 60, // 1 hour
  longTaskWarningThreshold: 120, // 2 hours
  enableBreakReminders: true,
  enableLongTaskWarnings: true
};

class NotificationService {
  private breakReminderJob: cron.ScheduledTask | null = null;
  private longTaskCheckJob: cron.ScheduledTask | null = null;

  initialize() {
    console.log('🔔 Initializing notification service...');
    
    // Start break reminder job (runs every 15 minutes to check for users who need breaks)
    this.breakReminderJob = cron.schedule('*/15 * * * *', async () => {
      await this.checkBreakReminders();
    }, {
      scheduled: false
    });

    // Start long task warning job (runs every 10 minutes to check for long-running tasks)
    this.longTaskCheckJob = cron.schedule('*/10 * * * *', async () => {
      await this.checkLongRunningTasks();
    }, {
      scheduled: false
    });

    // Start the jobs
    this.breakReminderJob.start();
    this.longTaskCheckJob.start();

    console.log('✅ Notification service started');
  }

  async checkBreakReminders() {
    try {
      // Get all users who have active time tracking
      const activeTimeEntries = await prisma.timeEntry.findMany({
        where: {
          endTime: null // Active time entries
        },
        include: {
          task: {
            include: {
              user: true
            }
          }
        }
      });

      for (const entry of activeTimeEntries) {
        const sessionDuration = differenceInMinutes(new Date(), entry.startTime);
        const settings = defaultSettings; // In a real app, you'd fetch user-specific settings

        if (settings.enableBreakReminders && 
            sessionDuration >= settings.breakReminderInterval &&
            sessionDuration % settings.breakReminderInterval === 0) {
          
          await this.sendBreakReminder(entry.task.user.id, sessionDuration);
        }
      }
    } catch (error) {
      console.error('Error checking break reminders:', error);
    }
  }

  async checkLongRunningTasks() {
    try {
      // Get all active time entries that have been running for too long
      const longRunningEntries = await prisma.timeEntry.findMany({
        where: {
          endTime: null, // Active time entries
          startTime: {
            lte: new Date(Date.now() - (defaultSettings.longTaskWarningThreshold * 60 * 1000))
          }
        },
        include: {
          task: {
            include: {
              user: true,
              category: true
            }
          }
        }
      });

      for (const entry of longRunningEntries) {
        const sessionDuration = differenceInMinutes(new Date(), entry.startTime);
        await this.sendLongTaskWarning(entry.task.user.id, entry.task.title, sessionDuration);
      }
    } catch (error) {
      console.error('Error checking long running tasks:', error);
    }
  }

  async sendBreakReminder(userId: string, sessionDuration: number) {
    try {
      // In a real application, you would:
      // 1. Send email notification
      // 2. Push notification to mobile app
      // 3. Store in-app notification
      // 4. Send WebSocket message to connected clients

      console.log(`🔔 Break reminder for user ${userId}: Session running for ${sessionDuration} minutes`);
      
      // Store notification in database for in-app display
      await this.storeNotification(userId, 'break_reminder', {
        message: `You've been working for ${sessionDuration} minutes. Consider taking a break!`,
        type: 'reminder',
        sessionDuration
      });
    } catch (error) {
      console.error('Error sending break reminder:', error);
    }
  }

  async sendLongTaskWarning(userId: string, taskTitle: string, duration: number) {
    try {
      console.log(`⚠️ Long task warning for user ${userId}: "${taskTitle}" running for ${duration} minutes`);
      
      await this.storeNotification(userId, 'long_task_warning', {
        message: `Task "${taskTitle}" has been running for ${duration} minutes. Don't forget to stop the timer!`,
        type: 'warning',
        taskTitle,
        duration
      });
    } catch (error) {
      console.error('Error sending long task warning:', error);
    }
  }

  async storeNotification(userId: string, type: string, data: any) {
    try {
      // Create notifications table in Prisma schema if needed
      // For now, we'll just log to console
      console.log(`📱 Notification stored for user ${userId}:`, {
        type,
        timestamp: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        data
      });
    } catch (error) {
      console.error('Error storing notification:', error);
    }
  }

  // API methods for managing notifications
  async getUserNotifications(userId: string) {
    // Return user's notifications (implement when notifications table is ready)
    return [];
  }

  async markNotificationRead(notificationId: string) {
    // Mark notification as read (implement when notifications table is ready)
    return true;
  }

  async updateUserSettings(userId: string, settings: Partial<NotificationSettings>) {
    // Update user's notification preferences (implement when settings table is ready)
    console.log(`Updated notification settings for user ${userId}:`, settings);
    return { ...defaultSettings, ...settings };
  }

  stop() {
    if (this.breakReminderJob) {
      this.breakReminderJob.stop();
    }
    if (this.longTaskCheckJob) {
      this.longTaskCheckJob.stop();
    }
    console.log('🔕 Notification service stopped');
  }
}

export const notificationService = new NotificationService();
