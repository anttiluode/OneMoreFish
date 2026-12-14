@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  "..\.venv\Scripts\python.exe" launch.py
) else (
  python launch.py
)
pause
