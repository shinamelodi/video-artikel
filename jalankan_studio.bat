@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Studio Produksi Video Artikel — Sobat Pengadaan
cd /d "%~dp0"

echo ========================================================
echo    STUDIO PRODUKSI VIDEO ARTIKEL (STREAMLIT + REMOTION)
echo ========================================================
echo.

:: Muat variabel lingkungan dari .env jika tersedia (mis. GEMINI_API_KEY)
if exist "%~dp0.env" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%~dp0.env") do (
        if not "%%~A"=="" set "%%~A=%%~B"
    )
)

:: Deteksi Python (prioritas virtual environment lokal)
set "PYTHON_EXE=python"
if exist "%~dp0.venv\Scripts\python.exe" (
    set "PYTHON_EXE=%~dp0.venv\Scripts\python.exe"
) else if exist "%~dp0venv\Scripts\python.exe" (
    set "PYTHON_EXE=%~dp0venv\Scripts\python.exe"
)

echo Menggunakan Python: %PYTHON_EXE%
"%PYTHON_EXE%" --version >nul 2>&1
if errorlevel 1 (
    where py >nul 2>&1
    if not errorlevel 1 (
        set "PYTHON_EXE=py"
    ) else (
        echo.
        echo [ERROR] Python tidak ditemukan. Pastikan Python sudah terpasang di Windows.
        pause
        exit /b 1
    )
)
"%PYTHON_EXE%" --version

:: Pastikan Streamlit & dependensi inti Python tersedia
"%PYTHON_EXE%" -c "import streamlit, PIL, docx" >nul 2>&1
if errorlevel 1 (
    echo.
    echo [INFO] Menginstal dependensi Python yang diperlukan...
    "%PYTHON_EXE%" -m pip install streamlit pillow python-docx pdfplumber google-genai
    if errorlevel 1 (
        echo [ERROR] Gagal menginstal dependensi Python.
        pause
        exit /b 1
    )
)

:: Cek paket opsional (Gemini AI & PDF) agar user tahu bila belum terpasang
"%PYTHON_EXE%" -c "from google import genai" >nul 2>&1
if errorlevel 1 (
    echo [INFO] Paket "google-genai" belum terpasang ^(opsional untuk fitur Gemini AI/TTS^).
    echo        Jalankan: "%PYTHON_EXE%" -m pip install google-genai pdfplumber
)

:: Pastikan dependensi Node.js (Remotion) tersedia
if not exist "%~dp0node_modules" (
    echo.
    echo [INFO] Folder node_modules belum ada. Menjalankan npm install...
    call npm install --loglevel=error
    if errorlevel 1 (
        echo [ERROR] Gagal menjalankan npm install. Pastikan Node.js sudah terpasang.
        pause
        exit /b 1
    )
)

echo.
echo Membuka Studio Produksi Video Artikel di browser...
echo (Tekan Ctrl+C di jendela ini untuk menghentikan server)
echo.

"%PYTHON_EXE%" -m streamlit run "%~dp0src\app_artikel.py" --server.headless false

if errorlevel 1 (
    echo.
    echo [ERROR] Aplikasi berhenti dengan error.
    pause
)
