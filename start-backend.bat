@echo off
REM Add Node.js to PATH
set PATH=%PATH%;C:\Program Files\nodejs

REM Navigate to backend
cd /d "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\backend"

REM Generate Prisma client
echo Generating Prisma client...
npx prisma generate

REM Start the backend server
echo Starting backend server...
npm run dev
