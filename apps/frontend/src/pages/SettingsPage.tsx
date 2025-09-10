import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Settings, Bell, Shield } from 'lucide-react';

interface NotificationSettings {
  breakReminderInterval: number;
  longTaskWarningThreshold: number;
  enableBreakReminders: boolean;
  enableLongTaskWarnings: boolean;
  enableBrowserNotifications: boolean;
  enableDesktopAlerts: boolean;
}

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState<NotificationSettings>({
    breakReminderInterval: 60,
    longTaskWarningThreshold: 120,
    enableBreakReminders: true,
    enableLongTaskWarnings: true,
    enableBrowserNotifications: true,
    enableDesktopAlerts: true
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  useEffect(() => {
    // Check current notification permission
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }

    // Load user settings from localStorage or API
    const savedSettings = localStorage.getItem(`settings_${user.id}`);
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, [user.id]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
        
        if (permission === 'granted') {
          showMessage('success', 'Notification permission granted!');
          setSettings(prev => ({ ...prev, enableBrowserNotifications: true }));
          setHasChanges(true);
        } else {
          showMessage('error', 'Notification permission denied');
          setSettings(prev => ({ ...prev, enableBrowserNotifications: false }));
          setHasChanges(true);
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
        showMessage('error', 'Failed to request notification permission');
      }
    }
  };

  const handleSettingChange = (key: keyof NotificationSettings, value: boolean | number) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      // Save to localStorage (in a real app, you'd save to backend)
      localStorage.setItem(`settings_${user.id}`, JSON.stringify(settings));
      
      // Here you would call your API to save settings
      // await api.put('/user/settings', settings);
      
      setHasChanges(false);
      showMessage('success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      showMessage('error', 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefaults = () => {
    setSettings({
      breakReminderInterval: 60,
      longTaskWarningThreshold: 120,
      enableBreakReminders: true,
      enableLongTaskWarnings: true,
      enableBrowserNotifications: true,
      enableDesktopAlerts: true
    });
    setHasChanges(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Settings className="h-6 w-6 text-gray-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">
                Settings
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-4">
                <Link
                  to="/dashboard"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Dashboard
                </Link>
                <Link
                  to="/tasks"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Tasks
                </Link>
                <Link
                  to="/live"
                  className="text-green-600 hover:text-green-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Live Charts
                </Link>
                <Link
                  to="/reports"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Reports
                </Link>
              </nav>
              <span className="text-gray-700">Welcome, {user.name}</span>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Message Display */}
          {message && (
            <div className={`mb-6 p-4 rounded-md ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}

          {/* Save Changes Bar */}
          {hasChanges && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-blue-800">
                  You have unsaved changes
                </p>
                <div className="space-x-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setHasChanges(false);
                      // Reset to last saved state - simplified for demo
                      location.reload();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={saveSettings}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {/* Notification Settings */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Bell className="h-5 w-5 text-blue-600" />
                  <div>
                    <CardTitle>Notifications</CardTitle>
                    <CardDescription>
                      Configure when and how you receive reminders and alerts
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Browser Notifications */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Browser Notifications</Label>
                    <p className="text-sm text-gray-600">
                      Receive notifications in your browser
                    </p>
                    {notificationPermission === 'denied' && (
                      <p className="text-xs text-red-600">
                        Permission denied. Please enable in browser settings.
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {notificationPermission === 'default' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={requestNotificationPermission}
                      >
                        Enable
                      </Button>
                    )}
                    <Switch
                      checked={settings.enableBrowserNotifications && notificationPermission === 'granted'}
                      onCheckedChange={(checked) => {
                        if (checked && notificationPermission !== 'granted') {
                          requestNotificationPermission();
                        } else {
                          handleSettingChange('enableBrowserNotifications', checked);
                        }
                      }}
                      disabled={notificationPermission === 'denied'}
                    />
                  </div>
                </div>

                {/* Break Reminders */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Break Reminders</Label>
                      <p className="text-sm text-gray-600">
                        Get reminded to take breaks during long work sessions
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableBreakReminders}
                      onCheckedChange={(checked) => handleSettingChange('enableBreakReminders', checked)}
                    />
                  </div>
                  
                  {settings.enableBreakReminders && (
                    <div className="ml-6 space-y-2">
                      <Label htmlFor="breakInterval" className="text-sm">
                        Reminder interval (minutes)
                      </Label>
                      <Input
                        id="breakInterval"
                        type="number"
                        min="15"
                        max="480"
                        step="15"
                        value={settings.breakReminderInterval}
                        onChange={(e) => handleSettingChange('breakReminderInterval', parseInt(e.target.value))}
                        className="w-32"
                      />
                      <p className="text-xs text-gray-500">
                        You'll be reminded every {settings.breakReminderInterval} minutes
                      </p>
                    </div>
                  )}
                </div>

                {/* Long Task Warnings */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">Long Task Warnings</Label>
                      <p className="text-sm text-gray-600">
                        Get alerted when a task runs for too long
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableLongTaskWarnings}
                      onCheckedChange={(checked) => handleSettingChange('enableLongTaskWarnings', checked)}
                    />
                  </div>
                  
                  {settings.enableLongTaskWarnings && (
                    <div className="ml-6 space-y-2">
                      <Label htmlFor="longTaskThreshold" className="text-sm">
                        Warning threshold (minutes)
                      </Label>
                      <Input
                        id="longTaskThreshold"
                        type="number"
                        min="30"
                        max="720"
                        step="30"
                        value={settings.longTaskWarningThreshold}
                        onChange={(e) => handleSettingChange('longTaskWarningThreshold', parseInt(e.target.value))}
                        className="w-32"
                      />
                      <p className="text-xs text-gray-500">
                        You'll be warned when a task runs for {settings.longTaskWarningThreshold} minutes
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* User Profile */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-green-600" />
                  <div>
                    <CardTitle>Profile</CardTitle>
                    <CardDescription>
                      Your account information and preferences
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Name</Label>
                    <p className="text-sm text-gray-600 mt-1">{user.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Email</Label>
                    <p className="text-sm text-gray-600 mt-1">{user.email}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Role</Label>
                    <p className="text-sm text-gray-600 mt-1 capitalize">{user.role || 'user'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Member Since</Label>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(user.createdAt || Date.now()).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>
                  Manage your settings and preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="outline"
                    onClick={resetToDefaults}
                  >
                    Reset to Defaults
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Export user data functionality
                      showMessage('success', 'Export feature coming soon!');
                    }}
                  >
                    Export Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};
