import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface TimeTrackingData {
  date: string;
  exerciseTime: number;
  medicationTime: number;
  monitoringTime: number;
  mealPrepTime: number;
  appointmentTime: number;
  educationTime: number;
  totalTime: number;
}

interface ActivityData {
  name: string;
  value: number;
  color: string;
}

interface TimeTrackingChartProps {
  data: TimeTrackingData[];
  title: string;
  height?: number;
  chartType?: 'bar' | 'stacked';
}

interface ActivityDistributionProps {
  data: ActivityData[];
  title: string;
  height?: number;
}

export const TimeTrackingChart: React.FC<TimeTrackingChartProps> = ({
  data,
  title,
  height = 350,
  chartType = 'stacked'
}) => {
  const formatDate = (dateString: string) => {
    return format(parseISO(dateString), 'MMM dd');
  };

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-2">
            {format(parseISO(label), 'MMMM dd, yyyy')}
          </p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              <span className="font-medium">{entry.name}:</span> {formatMinutes(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis 
            stroke="#6b7280" 
            fontSize={12}
            tickFormatter={formatMinutes}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          
          {chartType === 'stacked' ? (
            <>
              <Bar dataKey="exerciseTime" stackId="a" fill="#22c55e" name="Exercise" />
              <Bar dataKey="medicationTime" stackId="a" fill="#3b82f6" name="Medication" />
              <Bar dataKey="monitoringTime" stackId="a" fill="#f59e0b" name="Monitoring" />
              <Bar dataKey="mealPrepTime" stackId="a" fill="#ef4444" name="Meal Prep" />
              <Bar dataKey="appointmentTime" stackId="a" fill="#8b5cf6" name="Appointments" />
              <Bar dataKey="educationTime" stackId="a" fill="#06b6d4" name="Education" />
            </>
          ) : (
            <Bar dataKey="totalTime" fill="#3b82f6" name="Total Time" />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ActivityDistributionChart: React.FC<ActivityDistributionProps> = ({
  data,
  title,
  height = 300
}) => {
  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{data.name}</p>
          <p className="text-sm text-gray-600">
            Time: {formatMinutes(data.value)}
          </p>
          <p className="text-sm text-gray-600">
            Percentage: {((data.value / data.total) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null; // Don't show labels for slices smaller than 5%
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            formatter={(value, entry) => (
              <span style={{ color: entry.color }}>
                {value}: {formatMinutes(entry.payload?.value || 0)}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Real-time progress indicator
interface ProgressIndicatorProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  color?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  label,
  current,
  target,
  unit,
  color = '#3b82f6'
}) => {
  const percentage = Math.min((current / target) * 100, 100);
  const isComplete = current >= target;

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-medium text-gray-800">{label}</h4>
        <span className={`text-sm font-semibold ${isComplete ? 'text-green-600' : 'text-gray-600'}`}>
          {current} / {target} {unit}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className="h-3 rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: isComplete ? '#22c55e' : color
          }}
        />
      </div>
      <div className="flex justify-between items-center mt-2">
        <span className="text-xs text-gray-500">
          {percentage.toFixed(1)}% complete
        </span>
        {isComplete && (
          <span className="text-xs text-green-600 font-medium">✓ Goal achieved!</span>
        )}
      </div>
    </div>
  );
};
