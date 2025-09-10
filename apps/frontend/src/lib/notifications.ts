class NotificationManager {
  private permission: NotificationPermission = 'default';
  private isSupported: boolean = false;

  constructor() {
    this.isSupported = 'Notification' in window;
    if (this.isSupported) {
      this.permission = Notification.permission;
    }
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported) {
      throw new Error('Notifications are not supported in this browser');
    }

    if (this.permission === 'granted') {
      return this.permission;
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      throw error;
    }
  }

  async showNotification(title: string, options?: NotificationOptions): Promise<Notification | null> {
    if (!this.isSupported) {
      console.warn('Notifications not supported');
      return null;
    }

    if (this.permission !== 'granted') {
      console.warn('Notification permission not granted');
      return null;
    }

    try {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        timestamp: Date.now(),
        requireInteraction: false,
        ...options
      });

      // Auto-close after 5 seconds if not set
      if (!options?.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 5000);
      }

      return notification;
    } catch (error) {
      console.error('Error showing notification:', error);
      return null;
    }
  }

  async showBreakReminder(duration: number): Promise<Notification | null> {
    return this.showNotification('Time for a Break! 🌿', {
      body: `You've been working for ${duration} minutes. Consider taking a short break to stay productive.`,
      icon: '/icons/break.png',
      tag: 'break-reminder',
      actions: [
        { action: 'dismiss', title: 'Later' },
        { action: 'take-break', title: 'Take Break' }
      ]
    });
  }

  async showLongTaskWarning(taskTitle: string, duration: number): Promise<Notification | null> {
    return this.showNotification('Long Running Task ⚠️', {
      body: `"${taskTitle}" has been running for ${duration} minutes. Don't forget to stop the timer!`,
      icon: '/icons/warning.png',
      tag: 'long-task-warning',
      requireInteraction: true,
      actions: [
        { action: 'stop-timer', title: 'Stop Timer' },
        { action: 'continue', title: 'Continue' }
      ]
    });
  }

  async showTaskCompleted(taskTitle: string, duration: number): Promise<Notification | null> {
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    const timeText = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    return this.showNotification('Task Completed! ✅', {
      body: `"${taskTitle}" completed in ${timeText}. Great work!`,
      icon: '/icons/success.png',
      tag: 'task-completed'
    });
  }

  async showProductivityTip(): Promise<Notification | null> {
    const tips = [
      'Try the Pomodoro Technique: 25 minutes of focused work, then a 5-minute break.',
      'Break down large tasks into smaller, manageable chunks.',
      'Use time blocking to schedule specific tasks for specific time periods.',
      'Take regular breaks to maintain focus and productivity.',
      'Review your time tracking data to identify patterns and optimize your workflow.'
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];

    return this.showNotification('Productivity Tip 💡', {
      body: randomTip,
      icon: '/icons/tip.png',
      tag: 'productivity-tip'
    });
  }

  isPermissionGranted(): boolean {
    return this.permission === 'granted';
  }

  isNotificationSupported(): boolean {
    return this.isSupported;
  }

  getPermissionStatus(): NotificationPermission {
    return this.permission;
  }
}

// Create singleton instance
export const notificationManager = new NotificationManager();

// React hook for notification management
export function useNotifications() {
  const [permission, setPermission] = React.useState<NotificationPermission>(
    notificationManager.getPermissionStatus()
  );

  const requestPermission = async () => {
    try {
      const newPermission = await notificationManager.requestPermission();
      setPermission(newPermission);
      return newPermission;
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      throw error;
    }
  };

  const showNotification = (title: string, options?: NotificationOptions) => {
    return notificationManager.showNotification(title, options);
  };

  const showBreakReminder = (duration: number) => {
    return notificationManager.showBreakReminder(duration);
  };

  const showLongTaskWarning = (taskTitle: string, duration: number) => {
    return notificationManager.showLongTaskWarning(taskTitle, duration);
  };

  const showTaskCompleted = (taskTitle: string, duration: number) => {
    return notificationManager.showTaskCompleted(taskTitle, duration);
  };

  const showProductivityTip = () => {
    return notificationManager.showProductivityTip();
  };

  return {
    permission,
    isSupported: notificationManager.isNotificationSupported(),
    isGranted: notificationManager.isPermissionGranted(),
    requestPermission,
    showNotification,
    showBreakReminder,
    showLongTaskWarning,
    showTaskCompleted,
    showProductivityTip
  };
}

// Type definitions for notification actions
export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

export interface CustomNotificationOptions extends NotificationOptions {
  actions?: NotificationAction[];
}

// Import React at the top if using the hook
import React from 'react';
