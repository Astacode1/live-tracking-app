import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTask, useCreateTask, useUpdateTask } from '../hooks/useTasks';
import { CategoryDropdown } from '../components/CategoryDropdown';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

interface TaskFormData {
  title: string;
  description: string;
  categoryId?: string;
}

export const TaskFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isEditing = !!id;

  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    categoryId: undefined,
  });
  const [errors, setErrors] = useState<Partial<TaskFormData>>({});

  const { data: task, isLoading: taskLoading } = useTask(id || '');
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();

  // Populate form when editing
  useEffect(() => {
    if (isEditing && task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        categoryId: task.categoryId || undefined,
      });
    }
  }, [isEditing, task]);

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

  const validateForm = (): boolean => {
    const newErrors: Partial<TaskFormData> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        categoryId: formData.categoryId || undefined,
      };

      if (isEditing && id) {
        await updateTaskMutation.mutateAsync({ id, data: taskData });
      } else {
        await createTaskMutation.mutateAsync(taskData);
      }

      navigate('/tasks');
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleInputChange = (field: keyof TaskFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const isLoading = createTaskMutation.isPending || updateTaskMutation.isPending;

  if (isEditing && taskLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading task...</div>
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
                  className="text-gray-600 hover:text-gray-900 px-1"
                >
                  Tasks
                </Link>
                <Link
                  to="/dashboard"
                  className="text-gray-600 hover:text-gray-900 px-1"
                >
                  Dashboard
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.name}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Page Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditing ? 'Edit Task' : 'Create Task'}
            </h1>
            <p className="mt-1 text-gray-600">
              {isEditing ? 'Update your task details' : 'Create a new task to track time'}
            </p>
          </div>

          {/* Form */}
          <div className="bg-white shadow rounded-lg">
            <form onSubmit={handleSubmit} className="px-6 py-8 space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <Input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter task title"
                  className={errors.title ? 'border-red-500' : ''}
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Enter task description (optional)"
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <CategoryDropdown
                  value={formData.categoryId}
                  onChange={(categoryId) => handleInputChange('categoryId', categoryId || '')}
                  placeholder="Select a category (optional)"
                />
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <Link to="/tasks">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="min-w-[120px]"
                >
                  {isLoading ? '...' : isEditing ? 'Update Task' : 'Create Task'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
