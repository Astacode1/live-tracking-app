# 🚀 Time Tracker Application - Complete Setup Guide

This guide will walk you through setting up the complete time tracking application with all three phases implemented.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **pnpm 8+** - Install with: `npm install -g pnpm`
- **Docker Desktop** - [Download here](https://www.docker.com/products/docker-desktop/)
- **Git** - [Download here](https://git-scm.com/)

### Verify Prerequisites

```bash
node --version    # Should be 18.0.0 or higher
pnpm --version    # Should be 8.0.0 or higher
docker --version  # Should show Docker version
```

## 🛠️ Step-by-Step Setup

### Step 1: Project Setup

```bash
# Navigate to the project directory
cd "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING"

# Install all dependencies
pnpm install
```

### Step 2: Environment Configuration

1. **Create environment file**:
   ```bash
   copy .env.example .env
   ```

2. **Update the `.env` file** with your settings:
   ```env
   # Database Configuration
   DATABASE_URL="postgresql://timetracker:password123@localhost:5432/timetracker_db"
   
   # JWT Configuration
   JWT_SECRET="your-super-secret-jwt-key-here-make-it-long-and-random"
   JWT_EXPIRES_IN="7d"
   
   # Server Configuration
   PORT=3001
   NODE_ENV=development
   
   # Frontend Configuration
   FRONTEND_URL="http://localhost:5173"
   
   # Database Credentials (for Docker)
   POSTGRES_USER=timetracker
   POSTGRES_PASSWORD=password123
   POSTGRES_DB=timetracker_db
   ```

### Step 3: Database Setup

1. **Start PostgreSQL with Docker**:
   ```bash
   docker-compose up -d
   ```

2. **Verify database is running**:
   ```bash
   docker ps
   # Should show postgres container running on port 5432
   ```

3. **Run database migrations**:
   ```bash
   cd apps/backend
   pnpm db:migrate
   ```

4. **Generate Prisma client**:
   ```bash
   pnpm db:generate
   ```

5. **Seed database with sample data** (optional):
   ```bash
   pnpm db:seed
   ```

### Step 4: Start Development Servers

**Option A: Start both servers manually**

1. **Terminal 1 - Backend**:
   ```bash
   cd apps/backend
   pnpm dev
   ```
   Expected output:
   ```
   🚀 Server running on http://localhost:3001
   📊 Health check: http://localhost:3001/health
   🗄️  Database connected successfully
   ```

2. **Terminal 2 - Frontend**:
   ```bash
   cd apps/frontend
   pnpm dev
   ```
   Expected output:
   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: use --host to expose
   ```

**Option B: Use development script** (if available):
```bash
pnpm dev
```

## 🧪 Verify Installation

### 1. Health Check
Visit: http://localhost:3001/health
Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-09-04T10:30:00.000Z",
  "database": "connected"
}
```

### 2. Frontend Access
Visit: http://localhost:5173
- Should show the login/register page
- No console errors in browser dev tools

### 3. Database Connection
```bash
cd apps/backend
pnpm db:studio
```
- Should open Prisma Studio at http://localhost:5555
- Verify tables exist: User, Task, Category, TimeEntry

## 📱 First Use Walkthrough

### Step 1: Create Account
1. Go to http://localhost:5173
2. Click "Register" tab
3. Fill in:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "password123"
4. Click "Register"

### Step 2: Create Categories
1. Navigate to Tasks page
2. Click "Manage Categories"
3. Create categories like:
   - "Work" (Blue - #3B82F6)
   - "Personal" (Green - #10B981)
   - "Learning" (Purple - #8B5CF6)

### Step 3: Create Tasks
1. Click "New Task"
2. Create tasks like:
   - "Project Planning" (Work category)
   - "Code Review" (Work category)
   - "Exercise" (Personal category)

### Step 4: Track Time
1. Click the play button ▶️ on any task
2. Let it run for a minute
3. Click the stop button ⏹️
4. Verify time is recorded

### Step 5: View Dashboard
1. Navigate to Dashboard
2. Should see:
   - Summary cards with your tracked time
   - Category breakdown pie chart
   - Daily activity bar chart
   - Top tasks list

## 🔧 Development Commands

### Backend Commands
```bash
cd apps/backend

# Development
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm db:migrate       # Run migrations
pnpm db:seed          # Seed sample data
pnpm db:studio        # Open Prisma Studio
pnpm db:reset         # Reset database
pnpm db:generate      # Generate Prisma client

# Quality
pnpm lint             # Run ESLint
pnpm type-check       # Run TypeScript check
```

### Frontend Commands
```bash
cd apps/frontend

# Development
pnpm dev              # Start Vite dev server
pnpm build            # Build for production
pnpm preview          # Preview production build

# Quality
pnpm lint             # Run ESLint
pnpm type-check       # Run TypeScript check
```

### Root Commands
```bash
# Install all dependencies
pnpm install

# Lint all packages
pnpm lint

# Build all packages
pnpm build

# Run tests (if available)
pnpm test
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Database Connection Failed
**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solutions**:
```bash
# Check if Docker is running
docker ps

# Restart Docker containers
docker-compose down
docker-compose up -d

# Verify database URL in .env matches docker-compose.yml
```

#### 2. Port Already in Use
**Error**: `Error: listen EADDRINUSE: address already in use :::3001`

**Solutions**:
```bash
# Find process using port
netstat -ano | findstr :3001

# Kill process (replace PID)
taskkill /PID <PID> /F

# Or use different port in .env
PORT=3002
```

#### 3. Prisma Client Not Generated
**Error**: `Cannot find module '@prisma/client'`

**Solutions**:
```bash
cd apps/backend
pnpm db:generate
pnpm install
```

#### 4. Frontend Build Errors
**Error**: TypeScript or import errors

**Solutions**:
```bash
cd apps/frontend
pnpm install
npm audit fix

# Clear cache
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

#### 5. CORS Issues
**Error**: Browser console shows CORS errors

**Solutions**:
- Verify FRONTEND_URL in .env matches your frontend URL
- Check that backend is running on correct port
- Ensure no ad blockers are interfering

### Performance Issues

#### Slow Database Queries
```bash
# Check database performance
cd apps/backend
pnpm db:studio

# Verify indexes are created
# Check query execution plans
```

#### Frontend Performance
```bash
# Analyze bundle size
cd apps/frontend
pnpm build
pnpm preview

# Check for unnecessary re-renders
# Use React DevTools Profiler
```

## 🚀 Production Deployment

### Backend Deployment
1. **Environment Setup**:
   ```env
   NODE_ENV=production
   DATABASE_URL="your-production-db-url"
   JWT_SECRET="your-production-jwt-secret"
   ```

2. **Build and Deploy**:
   ```bash
   cd apps/backend
   pnpm build
   pnpm start
   ```

### Frontend Deployment
1. **Build**:
   ```bash
   cd apps/frontend
   pnpm build
   ```

2. **Deploy** the `dist` folder to your hosting service

### Database Migration
```bash
# Production migration
cd apps/backend
pnpm db:migrate --deploy
```

## 📊 Monitoring and Logging

### Application Logs
- Backend logs are in console output
- Frontend errors in browser console
- Database logs via `docker logs <container-id>`

### Health Monitoring
- Health endpoint: `GET /api/health`
- Database status included in health check
- Monitor response times and error rates

## 🔐 Security Considerations

1. **Environment Variables**: Never commit `.env` to version control
2. **JWT Secret**: Use a strong, random secret in production
3. **Database**: Use strong passwords and restrict access
4. **HTTPS**: Always use HTTPS in production
5. **CORS**: Restrict CORS origins in production

## 📈 Next Steps

After successful setup, you can:

1. **Customize the UI**: Modify Tailwind styles and components
2. **Add Features**: Implement additional analytics or integrations
3. **Scale**: Add caching, database optimization, or microservices
4. **Deploy**: Set up CI/CD pipelines for automated deployment
5. **Monitor**: Add application performance monitoring

## 🆘 Getting Help

If you encounter issues:

1. **Check logs** in both backend and frontend consoles
2. **Verify database** connection and migrations
3. **Review environment** variables
4. **Check prerequisites** versions
5. **Create an issue** with detailed error information

---

## ✅ Success Checklist

- [ ] Prerequisites installed and verified
- [ ] Project dependencies installed (`pnpm install`)
- [ ] Environment variables configured (`.env`)
- [ ] Database running (`docker-compose up -d`)
- [ ] Migrations completed (`pnpm db:migrate`)
- [ ] Backend server running (http://localhost:3001/health)
- [ ] Frontend server running (http://localhost:5173)
- [ ] Can register/login user
- [ ] Can create categories and tasks
- [ ] Can start/stop timers
- [ ] Dashboard shows analytics

**🎉 Congratulations! Your time tracking application is ready to use!**
