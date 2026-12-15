@echo off
setlocal
cd /d "%~dp0"
title Video Artikel - Remotion Launcher

if not exist "node_modules" (
    echo [INFO] Folder node_modules belum ada. Menjalankan npm install...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install gagal.
        pause
        exit /b 1
    )
)

:MENU
cls
echo ====================================================
echo   VIDEO ARTIKEL - REMOTION LAUNCHER
echo   Folder: %CD%
echo ====================================================
echo.
echo   [1] Buka Remotion Studio (Preview di Browser - Default)
echo   [2] Generate Suara + Render Video (npm run produksi)
echo   [3] Buka Studio Kerangka dan Ilustrasi (Streamlit)
echo   [0] Keluar
echo.
set "PILIH=1"
set /p "PILIH=Pilih menu [1/2/3/0] (Enter = 1): "

if "%PILIH%"=="1" goto STUDIO
if "%PILIH%"=="2" goto PRODUKSI
if "%PILIH%"=="3" goto STREAMLIT
if "%PILIH%"=="0" goto END
goto MENU

:STUDIO
echo.
echo Menjalankan Remotion Studio...
echo Tekan Ctrl+C di jendela ini untuk menghentikan server.
echo.
call npm run dev
echo.
pause
goto END

:PRODUKSI
echo.
echo Pilih Template untuk di-render (Landscape dan Vertikal ke folder out\):
echo   [1] T1-Infografis
echo   [2] T2-Whiteboard
echo   [3] T3-Visual
echo   [4] T4-Explainer
echo   [5] T5-MotionGraphic
echo   [6] T6-Storytelling (Default)
echo.
set "TPL=6"
set /p "TPL=Pilih template [1-6] (Enter = 6): "

set "NAMA_TPL=T6-Storytelling"
if "%TPL%"=="1" set "NAMA_TPL=T1-Infografis"
if "%TPL%"=="2" set "NAMA_TPL=T2-Whiteboard"
if "%TPL%"=="3" set "NAMA_TPL=T3-Visual"
if "%TPL%"=="4" set "NAMA_TPL=T4-Explainer"
if "%TPL%"=="5" set "NAMA_TPL=T5-MotionGraphic"
if "%TPL%"=="6" set "NAMA_TPL=T6-Storytelling"

echo.
echo Menjalankan produksi untuk %NAMA_TPL%...
call npm run produksi -- %NAMA_TPL%
echo.
pause
goto MENU

:STREAMLIT
echo.
echo Menjalankan Studio Kerangka ^& Ilustrasi (Streamlit)...
echo Tekan Ctrl+C di jendela ini untuk menghentikan server.
echo.
if exist ".venv\Scripts\python.exe" (
    call ".venv\Scripts\python.exe" -m streamlit run src/app_artikel.py
) else (
    where python >nul 2>&1
    if not errorlevel 1 (
        call python -m streamlit run src/app_artikel.py
    ) else (
        call py -m streamlit run src/app_artikel.py
    )
)
echo.
pause
goto MENU

:END
endlocal
