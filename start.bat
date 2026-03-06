@echo off
echo ========================================
echo   Bloch Gomb Szimulator Inditasa...
echo ========================================

timeout /t 2 >nul
start http://localhost:8000

"%~dp0bin\python.exe" -m http.server 8000

exit