import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTasks, useDeleteTask } from '../hooks/useTasks';
import { useCategories } from '../hooks/useTasks';
import { TaskCard } from '../components/TaskCard';
import { CategoryDropdown } from '../components/CategoryDropdown';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { TaskFilters } from '../lib/api';

export const TasksPage = () => {
  const { user, logout } = useAuth();
  const [filters, setFilters] = useState<TaskFilters>({});
  
  const { data: tasks = [], isLoading: tasksLoading, error } = useTasks(filters);
  const { data: categories = [] } = useCategories();
  const deleteTaskMutation = useDeleteTask();

  const handleFilterChange = (key: keyof TaskFilters, value: string | undefined) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined
    }));
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTaskMutation.mutateAsync(taskId);
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const clearFilters = () => {
    setFilters({});
  };

  const selectedCategory = categories.find(cat => cat.id === filters.categoryId);
  const hasActiveFilters = Object.values(filters).some(value => value !== undefined);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in</h2>
          <Link to="/auth" className="text-blue-600 hover:text-blue-500">
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/dashboard" className="text-xl font-semibold text-gray-900">
                Time Tracker
              </Link>
              <nav className="ml-8 space-x-4">
                <Link
                  to="/tasks"
                  className="text-blue-600 border-b-2 border-blue-600 pb-1 px-1"
                >
                  Tasks
                </Link>
                <Link
                  to="/dashboard"
                  className="text-gray-600 hover:text-gray-900 px-1"
                >
                  Dashboard
                </Link>
                <Link
                  to="/reports"
                  className="text-gray-600 hover:text-gray-900 px-1"
                >
                  Reports
                </Link>
                <Link
                  to="/live"
                  className="text-green-600 hover:text-green-700 px-1"
                >
                  Live Charts
                </Link>
                <Link
                  to="/settings"
                  className="text-gray-600 hover:text-gray-900 px-1"
                >
                  Settings
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-purple-600 hover:text-purple-700 px-1"
                  >
                    Admin
                  </Link>
                )}
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.name}</span>
              <Button onClick={logout} variant="outline" size="sm">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Page Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
              <p className="mt-1 text-gray-600">
                Manage your tasks and track time
              </p>
            </div>
            <Link to="/tasks/new">
              <Button>Create Task</Button>
            </Link>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <CategoryDropdown
                  value={filters.categoryId}
                  onChange={(categoryId) => handleFilterChange('categoryId', categoryId)}
                  placeholder="All categories"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <Input
                  type="date"
                  value={filters.startDate || ''}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <Input
                  type="date"
                  value={filters.endDate || ''}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                />
              </div>
            </div>
            
            {hasActiveFilters && (
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Active filters:</span>
                  {selectedCategory && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                      {selectedCategory.name}
                    </span>
                  )}
                  {filters.startDate && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                      From: {filters.startDate}
                    </span>
                  )}
                  {filters.endDate && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                      To: {filters.endDate}
                    </span>
                  )}
                </div>
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              </div>
            )}
          </div>

          {/* Task List */}
          <div className="space-y-4">
            {tasksLoading ? (
              <div className="text-center py-12">
                <div className="text-gray-500">Loading tasks...</div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-600">Error loading tasks. Please try again.</div>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 mb-4">
                  {hasActiveFilters ? 'No tasks match your filters.' : 'No tasks yet.'}
                </div>
                {!hasActiveFilters && (
                  <Link to="/tasks/new">
                    <Button>Create your first task</Button>
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-gray-600">
                    {tasks.length} task{tasks.length === 1 ? '' : 's'} found
                  </div>
                </div>
                
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={(task) => {
                      // Navigate to edit page - we'll implement this with routing
                      window.location.href = `/tasks/${task.id}/edit`;
                    }}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
