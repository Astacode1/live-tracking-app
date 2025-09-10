@echo off
set PATH=%PATH%;"C:\Program Files\nodejs"
cd /d "C:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\backend"
npx prisma generate
pause
