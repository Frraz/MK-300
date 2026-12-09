@echo off
rem Atualiza tudo: base de dados V076, presets (com validacao) e o site.
rem Uso: duplo clique neste arquivo. Depois abra html\index.html no navegador.
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set "ELECTRON_RUN_AS_NODE=1"
set "NODE=%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe"
if not exist "%NODE%" (
  echo Nao achei o VS Code em "%NODE%". Ele e usado como Node para rodar os scripts.
  pause
  exit /b 1
)

echo [1/3] Base de dados V076...
"%NODE%" docs\base-de-dados\construir-base.js >nul || goto erro

echo [2/3] Presets: validando e gerando...
"%NODE%" construir-site.js || goto erro

echo [3/3] Documentos do guia...
powershell -NoProfile -ExecutionPolicy Bypass -File gerar-html.ps1 || goto erro

echo.
echo Pronto. Abra html\index.html no navegador.
pause
exit /b 0

:erro
echo.
echo Parou com erro (veja acima). Nada foi publicado pela metade: corrija e rode de novo.
pause
exit /b 1
