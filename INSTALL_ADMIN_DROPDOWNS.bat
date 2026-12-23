@echo off
cd /d "%~dp0"
if not exist server.js (
 echo ERROR: Put these files beside server.js in your existing ZhiwaTech project.
 pause
 exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
 echo ERROR: Node.js not found. Install Node.js 22.
 pause
 exit /b 1
)
node --check server.js
if errorlevel 1 (
 echo ERROR: Existing server.js has a syntax error. No changes made.
 pause
 exit /b 1
)
node FIX_ADMIN_DROPDOWNS.js
if errorlevel 1 (pause & exit /b 1)
node --check server.js
if errorlevel 1 (
 echo ERROR: Syntax check failed. Restore server.js from timestamped backup.
 pause
 exit /b 1
)
echo Done. Verify Supabase records and start the website.
pause
