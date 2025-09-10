import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface HealthMetric {
  date: string;
  bloodSugar: number;
  insulinDoses: number;
  exerciseMinutes: number;
  weight?: number;
}

interface HealthMetricsChartProps {
  data: HealthMetric[];
  title: string;
  height?: number;
  showBloodSugar?: boolean;
  showInsulin?: boolean;
  showExercise?: boolean;
  showWeight?: boolean;
}

export const HealthMetricsChart: React.FC<HealthMetricsChartProps> = ({
  data,
  title,
  height = 300,
  showBloodSugar = true,
  showInsulin = true,
  showExercise = true,
  showWeight = false
}) => {
  const formatDate = (dateString: string) => {
    return format(parseISO(dateString), 'MMM dd');
  };

  const formatTooltipDate = (dateString: string) => {
    return format(parseISO(dateString), 'MMMM dd, yyyy');
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-2">
            {formatTooltipDate(label)}
          </p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              <span className="font-medium">{entry.name}:</span> {entry.value}
              {entry.dataKey === 'bloodSugar' && ' mg/dL'}
              {entry.dataKey === 'insulinDoses' && ' doses'}
              {entry.dataKey === 'exerciseMinutes' && ' minutes'}
              {entry.dataKey === 'weight' && ' lbs'}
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
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          
          {showBloodSugar && (
            <Line
              type="monotone"
              dataKey="bloodSugar"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
              name="Blood Sugar"
              connectNulls={false}
            />
          )}
          
          {showInsulin && (
            <Line
              type="monotone"
              dataKey="insulinDoses"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              name="Insulin Doses"
              connectNulls={false}
            />
          )}
          
          {showExercise && (
            <Line
              type="monotone"
              dataKey="exerciseMinutes"
              stroke="#22c55e"
              strokeWidth={2}
              dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
              name="Exercise (min)"
              connectNulls={false}
            />
          )}
          
          {showWeight && (
            <Line
              type="monotone"
              dataKey="weight"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
              name="Weight"
              connectNulls={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Area chart variation for cumulative data
export const HealthMetricsAreaChart: React.FC<HealthMetricsChartProps> = ({
  data,
  title,
  height = 300,
  showInsulin = true,
  showExercise = true
}) => {
  const formatDate = (dateString: string) => {
    return format(parseISO(dateString), 'MMM dd');
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip />
          <Legend />
          
          {showExercise && (
            <Area
              type="monotone"
              dataKey="exerciseMinutes"
              stackId="1"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.3}
              name="Exercise (min)"
            />
          )}
          
          {showInsulin && (
            <Area
              type="monotone"
              dataKey="insulinDoses"
              stackId="2"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.3}
              name="Insulin Doses"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
