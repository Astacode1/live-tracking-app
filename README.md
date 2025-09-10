# Time Tracker Application - Complete Implementation

A comprehensive time tracking application built with React, Node.js, and PostgreSQL featuring task management, live timers, and analytics dashboard.

## 🏗️ Architecture

- **Frontend**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Recharts
- **Backend**: Node.js + Express + TypeScript + Prisma + PostgreSQL
- **Monorepo**: pnpm workspaces
- **Database**: PostgreSQL (via Docker)
- **Development**: ESLint + Prettier + Husky (git hooks)

## 📁 Project Structure

```
root/
├── package.json (workspace root)
├── pnpm-workspace.yaml
├── .eslintrc.js
├── .prettierrc
├── docker-compose.yml
├── apps/
│   ├── frontend/ (React app)
│   │   ├── src/
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   └── tailwind.config.js
│   └── backend/ (Express app)
│       ├── src/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── tasks/
│       │   │   └── categories/
│       │   ├── middleware/
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
└── prisma/
    └── schema.prisma
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- pnpm (v8 or higher)
- Docker and Docker Compose

### Installation

1. **Clone and install dependencies**:
   ```bash
   pnpm install
   ```

2. **Start the database**:
   ```bash
   docker-compose up -d
   ```

3. **Set up the database**:
   ```bash
   pnpm db:generate
   pnpm db:push
   ```

4. **Start development servers**:
   ```bash
   pnpm dev
   ```

This will start:
- Frontend at `http://localhost:5173`
- Backend at `http://localhost:3001`
- Database at `localhost:5432`

## 📋 Available Scripts

### Root Level Scripts

- `pnpm dev` - Start both frontend and backend in development mode
- `pnpm build` - Build both applications
- `pnpm start` - Start the backend in production mode
- `pnpm lint` - Lint all code
- `pnpm lint:fix` - Lint and fix all code
- `pnpm format` - Format all code with Prettier
- `pnpm format:check` - Check code formatting

### Database Scripts

- `pnpm db:generate` - Generate Prisma client
- `pnpm db:migrate` - Run database migrations
- `pnpm db:push` - Push schema changes to database
- `pnpm db:studio` - Open Prisma Studio

### Individual App Scripts

```bash
# Frontend only
pnpm --filter frontend dev
pnpm --filter frontend build

# Backend only
pnpm --filter backend dev
pnpm --filter backend build
```

## 🗄️ Database Schema

### Users
- Authentication and user management
- One-to-many relationship with tasks and categories

### Categories
- Task organization and grouping
- User-specific categories with colors
- One-to-many relationship with tasks

### Tasks
- Main entities for time tracking
- Belong to users and optionally to categories
- One-to-many relationship with time entries

### Time Entries
- Individual time tracking sessions
- Start and end times for each task
- Belong to specific tasks

## 🔑 Environment Variables

Copy `.env` to `.env.local` and configure:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/timetracking"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV="development"

# CORS
FRONTEND_URL="http://localhost:5173"
```

## 🔐 Authentication

The application uses JWT-based authentication:

- **Registration**: `POST /api/auth/register`
- **Login**: `POST /api/auth/login`
- **Protected routes**: Include `Authorization: Bearer <token>` header

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh token (placeholder)

### Tasks
- `GET /api/tasks` - Get all user tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/start` - Start time tracking
- `POST /api/tasks/:id/stop` - Stop time tracking

### Categories
- `GET /api/categories` - Get all user categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

## 🛠️ Development Workflow

### Code Quality

The project includes automatic code quality checks:

- **ESLint**: Linting for TypeScript/JavaScript
- **Prettier**: Code formatting
- **Husky**: Git hooks for pre-commit checks
- **lint-staged**: Run checks only on staged files

### Pre-commit Hooks

Before each commit, the following checks run automatically:
- ESLint with auto-fix
- Prettier formatting
- TypeScript compilation check

### Adding New Features

1. Create feature branch: `git checkout -b feature/feature-name`
2. Make changes following the established patterns
3. Ensure tests pass and linting succeeds
4. Submit pull request

## 🐳 Docker

The project includes Docker configuration for the PostgreSQL database:

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# View logs
docker-compose logs postgres

# Reset database (⚠️ destroys data)
docker-compose down -v
docker-compose up -d
```

## 🔧 Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3001, 5173, and 5432 are available
2. **Database connection**: Verify Docker container is running
3. **TypeScript errors**: Run `pnpm db:generate` after schema changes
4. **Dependencies**: Delete `node_modules` and `pnpm-lock.yaml`, then `pnpm install`

### Useful Commands

```bash
# Check running processes
npx kill-port 3001  # Kill backend
npx kill-port 5173  # Kill frontend

# Reset everything
docker-compose down -v
rm -rf node_modules apps/*/node_modules
pnpm install
```

## 📚 Technology Stack

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling
- **shadcn/ui**: Modern UI components
- **Recharts**: Data visualization
- **React Router**: Client-side routing
- **Tanstack Query**: Data fetching and caching
- **React Hook Form**: Form handling

### Backend
- **Express**: Web framework
- **TypeScript**: Type safety
- **Prisma**: Database ORM
- **PostgreSQL**: Database
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **Zod**: Runtime validation
- **Helmet**: Security middleware
- **CORS**: Cross-origin requests

### Development Tools
- **pnpm**: Package manager and workspaces
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Husky**: Git hooks
- **Docker**: Database containerization

## 🚧 Next Steps (Phase 1+)

This Phase 0 provides the foundation. Future phases will implement:

1. **Task Management UI**: Create, edit, delete tasks
2. **Time Tracking**: Start/stop timers, manual entries
3. **Categories**: Category management interface
4. **Dashboard**: Analytics and reporting with charts
5. **Advanced Features**: Filters, search, export, etc.

## 📄 License

This project is for development purposes. Add your license here.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure all checks pass
5. Submit a pull request

---

Built with ❤️ using modern web technologies
