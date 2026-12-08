@echo off
title Enviagora - Padronizar estacao
rem Baixa o programa da Enviagora (enviagora.com.br/driver-estacao), extrai e abre como administrador.
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Pedindo permissao de administrador... clique em SIM.
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
echo.
echo   Enviagora - baixando o programa da estacao...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; $p='C:\Users\Public\Enviagora-Padronizacao'; if (Test-Path $p) { Remove-Item $p -Recurse -Force }; New-Item -ItemType Directory -Path $p | Out-Null; Invoke-WebRequest -Uri 'https://github.com/enviagora-dev/estacoes-enviagora/raw/main/Padronizacao-Estacoes-Enviagora.zip' -OutFile \"$p\programa.zip\" -UseBasicParsing; Expand-Archive -Path \"$p\programa.zip\" -DestinationPath $p -Force"
if %errorlevel% neq 0 (
  echo.
  echo   Nao consegui baixar. Confira a internet e rode de novo.
  pause
  exit /b
)
call "C:\Users\Public\Enviagora-Padronizacao\Padronizacao-Estacoes-Enviagora\Padronizar estacao.bat"
