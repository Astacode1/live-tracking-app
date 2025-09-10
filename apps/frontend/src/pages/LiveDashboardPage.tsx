import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  TrendingUp, 
  Clock, 
  Heart,
  Droplets
} from 'lucide-react';
import { HealthMetricsChart, HealthMetricsAreaChart } from '../components/charts/HealthMetricsChart';
import { TimeTrackingChart, ActivityDistributionChart, ProgressIndicator } from '../components/charts/TimeTrackingChart';
import { format, subDays } from 'date-fns';

interface LiveDashboardProps {
  userId?: string;
}

// Mock real-time data generation (in production, this would come from WebSocket)
const generateMockHealthData = () => {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    data.push({
      date,
      bloodSugar: 120 + Math.random() * 60, // 120-180 mg/dL
      insulinDoses: 3 + Math.floor(Math.random() * 3), // 3-5 doses
      exerciseMinutes: 30 + Math.random() * 60, // 30-90 minutes
      weight: 165 + Math.random() * 10 // Mock weight data
    });
  }
  return data;
};

const generateMockTimeData = () => {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    data.push({
      date,
      exerciseTime: 30 + Math.random() * 60,
      medicationTime: 15 + Math.random() * 15,
      monitoringTime: 10 + Math.random() * 20,
      mealPrepTime: 60 + Math.random() * 90,
      appointmentTime: Math.random() > 0.7 ? 60 + Math.random() * 120 : 0,
      educationTime: Math.random() > 0.5 ? 30 + Math.random() * 60 : 0,
      totalTime: 0
    });
  }
  
  // Calculate total time
  return data.map(day => ({
    ...day,
    totalTime: day.exerciseTime + day.medicationTime + day.monitoringTime + 
               day.mealPrepTime + day.appointmentTime + day.educationTime
  }));
};

const generateActivityDistribution = () => {
  return [
    { name: 'Exercise & Fitness', value: 210, color: '#22c55e' },
    { name: 'Medication Management', value: 105, color: '#3b82f6' },
    { name: 'Blood Sugar Monitoring', value: 90, color: '#f59e0b' },
    { name: 'Meal Planning', value: 420, color: '#ef4444' },
    { name: 'Medical Appointments', value: 180, color: '#8b5cf6' },
    { name: 'Diabetes Education', value: 150, color: '#06b6d4' }
  ];
};

export const LiveDashboard: React.FC<LiveDashboardProps> = () => {
  const [healthData, setHealthData] = useState(generateMockHealthData());
  const [timeData, setTimeData] = useState(generateMockTimeData());
  const [activityData] = useState(generateActivityDistribution());
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isLive, setIsLive] = useState(true);

  // Simulate real-time updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Update today's data with small variations
      setHealthData(prev => {
        const updated = [...prev];
        const todayIndex = updated.length - 1;
        if (updated[todayIndex]) {
          updated[todayIndex] = {
            ...updated[todayIndex],
            bloodSugar: Math.max(80, Math.min(200, updated[todayIndex].bloodSugar + (Math.random() - 0.5) * 10)),
            exerciseMinutes: Math.max(0, updated[todayIndex].exerciseMinutes + (Math.random() - 0.5) * 5),
          };
        }
        return updated;
      });

      setTimeData(prev => {
        const updated = [...prev];
        const todayIndex = updated.length - 1;
        if (updated[todayIndex]) {
          updated[todayIndex] = {
            ...updated[todayIndex],
            exerciseTime: Math.max(0, updated[todayIndex].exerciseTime + Math.random() * 2),
            medicationTime: Math.max(0, updated[todayIndex].medicationTime + Math.random() * 1),
          };
        }
        return updated;
      });

      setLastUpdated(new Date());
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [isLive]);

  const todayStats = {
    bloodSugar: healthData[healthData.length - 1]?.bloodSugar || 0,
    exerciseMinutes: healthData[healthData.length - 1]?.exerciseMinutes || 0,
    insulinDoses: healthData[healthData.length - 1]?.insulinDoses || 0,
    totalTimeToday: timeData[timeData.length - 1]?.totalTime || 0
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Live Health Dashboard</h1>
            <p className="text-gray-600 mt-2">Real-time diabetic care tracking and analytics</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm text-gray-600">
                {isLive ? 'Live' : 'Paused'}
              </span>
            </div>
            <button
              onClick={() => setIsLive(!isLive)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isLive 
                  ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {isLive ? 'Pause' : 'Resume'} Updates
            </button>
            <span className="text-xs text-gray-500">
              Last updated: {format(lastUpdated, 'HH:mm:ss')}
            </span>
          </div>
        </div>
      </div>

      {/* Real-time Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <Droplets className="h-8 w-8 text-red-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Blood Sugar</p>
              <p className="text-2xl font-bold text-gray-900">
                {todayStats.bloodSugar.toFixed(0)} <span className="text-sm text-gray-500">mg/dL</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Exercise Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {todayStats.exerciseMinutes.toFixed(0)} <span className="text-sm text-gray-500">min</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <Heart className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Insulin Doses</p>
              <p className="text-2xl font-bold text-gray-900">
                {todayStats.insulinDoses} <span className="text-sm text-gray-500">doses</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Time Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.floor(todayStats.totalTimeToday / 60)}h {Math.floor(todayStats.totalTimeToday % 60)}m
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <ProgressIndicator
          label="Daily Exercise Goal"
          current={todayStats.exerciseMinutes}
          target={60}
          unit="min"
          color="#22c55e"
        />
        <ProgressIndicator
          label="Blood Sugar Checks"
          current={4}
          target={6}
          unit="checks"
          color="#f59e0b"
        />
        <ProgressIndicator
          label="Weekly Meal Prep"
          current={5}
          target={7}
          unit="days"
          color="#ef4444"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <HealthMetricsChart
          data={healthData}
          title="Health Metrics Trends (7 Days)"
          height={400}
        />
        
        <TimeTrackingChart
          data={timeData}
          title="Daily Activity Time Tracking"
          height={400}
          chartType="stacked"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <HealthMetricsAreaChart
          data={healthData}
          title="Exercise & Medication Patterns"
          height={350}
          showBloodSugar={false}
        />
        
        <ActivityDistributionChart
          data={activityData}
          title="Weekly Activity Distribution"
          height={350}
        />
      </div>

      {/* Insights Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-blue-500" />
          Real-time Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-800">Exercise Streak</h4>
            <p className="text-sm text-green-600 mt-1">
              7 days in a row! Keep up the great work.
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800">Blood Sugar Stability</h4>
            <p className="text-sm text-blue-600 mt-1">
              Your levels have been stable for the past 3 days.
            </p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-medium text-purple-800">Medication Adherence</h4>
            <p className="text-sm text-purple-600 mt-1">
              100% adherence this week. Excellent!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
