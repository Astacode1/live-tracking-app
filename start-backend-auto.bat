@echo off
set PATH=%PATH%;C:\Program Files\nodejs
cd /d "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\apps\backend"

echo Generating Prisma client...
echo y | npx prisma generate

echo Starting backend server...
npm run dev
