@echo off
REM Add Node.js to PATH
set PATH=%PATH%;C:\Program Files\nodejs

REM Navigate to frontend
cd /d "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\apps\frontend"

REM Start the frontend server
npm run dev
