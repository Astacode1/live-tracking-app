import { useState, useEffect } from 'react';
import { Task } from '../lib/api';
import { Button } from './ui/button';
import { useStartTask, useStopTask } from '../hooks/useTasks';
import { formatDuration, formatDateTime, cn } from '../lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
}

export const TaskCard = ({ task, onEdit, onDelete }: TaskCardProps) => {
  const [currentDuration, setCurrentDuration] = useState(task.totalDuration);
  const [isRunning, setIsRunning] = useState(task.isRunning);
  
  const startTaskMutation = useStartTask();
  const stopTaskMutation = useStopTask();

  // Update duration every second when task is running
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning) {
      interval = setInterval(() => {
        setCurrentDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning]);

  // Sync with props when task changes
  useEffect(() => {
    setCurrentDuration(task.totalDuration);
    setIsRunning(task.isRunning);
  }, [task.totalDuration, task.isRunning]);

  const handleStartStop = async () => {
    try {
      if (isRunning) {
        await stopTaskMutation.mutateAsync(task.id);
        setIsRunning(false);
      } else {
        await startTaskMutation.mutateAsync(task.id);
        setIsRunning(true);
      }
    } catch (error) {
      console.error('Error toggling task timer:', error);
    }
  };

  const isLoading = startTaskMutation.isPending || stopTaskMutation.isPending;

  return (
    <div className={cn(
      "border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow",
      isRunning && "border-green-500 bg-green-50"
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {task.title}
            </h3>
            {task.category && (
              <span 
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: task.category.color || '#3b82f6' }}
              >
                {task.category.name}
              </span>
            )}
          </div>
          
          {task.description && (
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
              {task.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <span className="font-medium">Duration:</span>
              <span className={cn(
                "font-mono",
                isRunning && "text-green-600 font-semibold"
              )}>
                {formatDuration(currentDuration)}
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <span className="font-medium">Created:</span>
              <span>{formatDateTime(task.createdAt)}</span>
            </div>
          </div>

          {task.timeEntries.length > 0 && (
            <div className="mt-2 text-xs text-gray-500">
              {task.timeEntries.length} time entr{task.timeEntries.length === 1 ? 'y' : 'ies'}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 ml-4">
          <Button
            onClick={handleStartStop}
            disabled={isLoading}
            variant={isRunning ? 'destructive' : 'default'}
            size="sm"
            className="min-w-[80px]"
          >
            {isLoading ? '...' : isRunning ? 'Stop' : 'Start'}
          </Button>
          
          <div className="flex gap-1">
            {onEdit && (
              <Button
                onClick={() => onEdit(task)}
                variant="outline"
                size="sm"
                className="px-2"
              >
                Edit
              </Button>
            )}
            
            {onDelete && (
              <Button
                onClick={() => onDelete(task.id)}
                variant="outline"
                size="sm"
                className="px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>

      {isRunning && (
        <div className="mt-3 pt-3 border-t border-green-200">
          <div className="flex items-center gap-2 text-sm text-green-700">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="font-medium">Timer running</span>
          </div>
        </div>
      )}
    </div>
  );
};
