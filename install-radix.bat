@echo off
set PATH=%PATH%;C:\Program Files\nodejs
cd /d "c:\Users\OWNER\todo_project\DIABETIC GROUP\time_tracking\templates\TIMETRACKING\apps\frontend"

echo Installing missing dependencies...
npm install @radix-ui/react-label @radix-ui/react-switch
