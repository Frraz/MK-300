@echo off
rem Inicia o app MK-300 visivel na rede local (celular, tablet, outro PC). Veja start.md.
where node >nul 2>nul || (echo Node.js nao encontrado. Instale com: winget install OpenJS.NodeJS.LTS & pause & exit /b 1)
cd /d "%~dp0app"
node scripts\start.mjs --rede %*
pause
