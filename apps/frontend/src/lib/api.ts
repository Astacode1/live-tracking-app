import axios, { AxiosResponse } from 'axios';

const API_BASE_URL = '/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Types
export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  userId: string;
  isRunning: boolean;
  totalDuration: number;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  timeEntries: TimeEntry[];
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  color?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tasks: number;
  };
}

export interface TimeEntry {
  id: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  taskId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  categoryId?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  categoryId?: string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  color?: string;
}

export interface TaskFilters {
  categoryId?: string;
  startDate?: string;
  endDate?: string;
}

export interface DashboardData {
  totalToday: number;
  totalThisWeek: number;
  totalThisMonth: number;
  categoryBreakdown: Array<{
    categoryId: string;
    categoryName: string;
    color: string;
    totalTime: number;
  }>;
  dailyActivity: Array<{
    date: string;
    totalTime: number;
  }>;
  topTasks: Array<{
    taskId: string;
    title: string;
    totalTime: number;
  }>;
  productivityScore: number;
  averageSessionTime: number;
  totalActiveDays: number;
  currentStreak: number;
  longestStreak: number;
}

// API functions
export const taskApi = {
  // Get all tasks with optional filters
  getTasks: (filters?: TaskFilters): Promise<AxiosResponse<Task[]>> => {
    const params = new URLSearchParams();
    if (filters?.categoryId) params.append('categoryId', filters.categoryId);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    
    return api.get(`/tasks?${params.toString()}`);
  },

  // Get single task by ID
  getTask: (id: string): Promise<AxiosResponse<Task>> => {
    return api.get(`/tasks/${id}`);
  },

  // Create new task
  createTask: (data: CreateTaskRequest): Promise<AxiosResponse<Task>> => {
    return api.post('/tasks', data);
  },

  // Update task
  updateTask: (id: string, data: UpdateTaskRequest): Promise<AxiosResponse<Task>> => {
    return api.put(`/tasks/${id}`, data);
  },

  // Delete task
  deleteTask: (id: string): Promise<AxiosResponse<{ message: string }>> => {
    return api.delete(`/tasks/${id}`);
  },

  // Start timer for task
  startTask: (id: string): Promise<AxiosResponse<{ message: string; timeEntry: TimeEntry }>> => {
    return api.post(`/tasks/${id}/start`);
  },

  // Stop timer for task
  stopTask: (id: string): Promise<AxiosResponse<{ message: string; timeEntry: TimeEntry }>> => {
    return api.post(`/tasks/${id}/stop`);
  },
};

export const categoryApi = {
  // Get all categories
  getCategories: (): Promise<AxiosResponse<Category[]>> => {
    return api.get('/categories');
  },

  // Create new category
  createCategory: (data: CreateCategoryRequest): Promise<AxiosResponse<Category>> => {
    return api.post('/categories', data);
  },

  // Update category
  updateCategory: (id: string, data: Partial<CreateCategoryRequest>): Promise<AxiosResponse<Category>> => {
    return api.put(`/categories/${id}`, data);
  },

  // Delete category
  deleteCategory: (id: string): Promise<AxiosResponse<{ message: string }>> => {
    return api.delete(`/categories/${id}`);
  },
};

export const dashboardApi = {
  // Get dashboard analytics data - BYPASSED WITH MOCK DATA
  getDashboard: (): Promise<AxiosResponse<DashboardData>> => {
    // Return mock data instead of API call
    const mockData: DashboardData = {
      totalToday: 240, // 4 hours
      totalThisWeek: 1680, // 28 hours
      totalThisMonth: 7200, // 120 hours
      categoryBreakdown: [
        { categoryId: '1', categoryName: 'Blood Sugar Monitoring', color: '#ef4444', totalTime: 180 },
        { categoryId: '2', categoryName: 'Exercise', color: '#22c55e', totalTime: 300 },
        { categoryId: '3', categoryName: 'Medication', color: '#3b82f6', totalTime: 120 },
        { categoryId: '4', categoryName: 'Diet Planning', color: '#f59e0b', totalTime: 240 }
      ],
      dailyActivity: [
        { date: '2025-09-03', totalTime: 200 },
        { date: '2025-09-04', totalTime: 180 },
        { date: '2025-09-05', totalTime: 240 },
        { date: '2025-09-06', totalTime: 160 },
        { date: '2025-09-07', totalTime: 220 },
        { date: '2025-09-08', totalTime: 280 },
        { date: '2025-09-09', totalTime: 240 }
      ],
      topTasks: [
        { taskId: '1', title: 'Morning Blood Sugar Check', totalTime: 120 },
        { taskId: '2', title: 'Evening Walk', totalTime: 180 },
        { taskId: '3', title: 'Insulin Administration', totalTime: 90 }
      ],
      productivityScore: 85,
      averageSessionTime: 45,
      totalActiveDays: 28,
      currentStreak: 7,
      longestStreak: 14
    };
    
    return Promise.resolve({ data: mockData } as AxiosResponse<DashboardData>);
  },
};

export default api;
