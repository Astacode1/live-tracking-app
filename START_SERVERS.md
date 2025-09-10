# 🚀 Server Startup Instructions

## Prerequisites Installation

Since Node.js and package managers are not currently installed, please follow these steps:

### 1. Install Node.js
1. Download Node.js from https://nodejs.org/
2. Install the LTS version (includes npm)
3. Restart your terminal/PowerShell

### 2. Install pnpm (Package Manager)
```powershell
npm install -g pnpm
```

### 3. Verify Installation
```powershell
node --version
npm --version
pnpm --version
```

## 🏃‍♂️ Starting the Servers

### Option 1: Start Both Servers (Recommended)
```powershell
# Navigate to project root
cd "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING"

# Install all dependencies
pnpm install

# Start both backend and frontend servers
pnpm dev
```

### Option 2: Start Servers Individually

#### Backend Server
```powershell
# Navigate to backend
cd "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\apps\backend"

# Install dependencies
pnpm install

# Start backend development server
pnpm dev
```

#### Frontend Server (New Terminal)
```powershell
# Navigate to frontend
cd "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\apps\frontend"

# Install dependencies
pnpm install

# Start frontend development server
pnpm dev
```

## 🗄️ Database Setup

### 1. Set up PostgreSQL Database
- Install PostgreSQL
- Create a database named `time_tracker`
- Update connection string in `.env`

### 2. Environment Variables
Create `.env` file in backend directory:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/time_tracker"
JWT_SECRET="your-jwt-secret-key"
PORT=3001
FRONTEND_URL="http://localhost:5173"
```

### 3. Run Database Migrations
```powershell
# From project root
pnpm db:migrate
pnpm db:generate
```

### 4. Seed Database (Optional)
```powershell
pnpm --filter backend db:seed
```

## 🌐 Access URLs

Once servers are running:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health
- **Database Studio**: `pnpm db:studio`

## 🔧 Troubleshooting

### Common Issues:

1. **Port Already in Use**
   ```powershell
   # Kill process on port 3001 (backend)
   netstat -ano | findstr :3001
   taskkill /PID <PID> /F
   
   # Kill process on port 5173 (frontend)
   netstat -ano | findstr :5173
   taskkill /PID <PID> /F
   ```

2. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check connection string in `.env`
   - Ensure database exists

3. **Package Installation Issues**
   ```powershell
   # Clear cache and reinstall
   pnpm store prune
   pnpm install --force
   ```

## 📊 Application Features

Once running, you can access:

- ✅ **Task Management** - Create, edit, track tasks
- ✅ **Dashboard** - Analytics and visualizations  
- ✅ **Reports** - CSV/PDF export
- ✅ **Settings** - Notification preferences
- ✅ **Admin Panel** - User management (for admin users)
- ✅ **Offline Mode** - Works without internet

## 🔑 Initial Admin Setup

To create an admin user:
1. Register a regular account through the UI
2. Manually update the database:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
   ```

## 📝 Development Notes

- Backend runs on Express.js with TypeScript
- Frontend runs on React + Vite
- Database uses Prisma ORM with PostgreSQL
- Hot reload enabled for development
- ESLint and Prettier configured for code quality

Ready to track your time efficiently! 🎯
