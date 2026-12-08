# Enviagora - instalacao rapida da padronizacao da estacao
# Uso (Win+R):  powershell "irm enviagora.com.br/driver-estacao/auto | iex"
# Baixa o mesmo zip de enviagora.com.br/driver-estacao, extrai e abre o "Padronizar estacao" como administrador.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$pasta = 'C:\Users\Public\Enviagora-Padronizacao'
if (Test-Path $pasta) { Remove-Item $pasta -Recurse -Force }
New-Item -ItemType Directory -Path $pasta | Out-Null

Write-Host ''
Write-Host '  Enviagora - baixando o programa da estacao...' -ForegroundColor Green
$zip = Join-Path $pasta 'programa.zip'
Invoke-WebRequest -Uri 'https://github.com/enviagora-dev/estacoes-enviagora/raw/main/Padronizacao-Estacoes-Enviagora.zip' -OutFile $zip -UseBasicParsing
Expand-Archive -Path $zip -DestinationPath $pasta -Force

$bat = Join-Path $pasta 'Padronizacao-Estacoes-Enviagora\Padronizar estacao.bat'
if (-not (Test-Path $bat)) { Write-Host '  Nao encontrei o programa dentro do zip.' -ForegroundColor Red; return }

Write-Host '  Pronto. Clique em SIM na janela do Windows para continuar.' -ForegroundColor Green
Start-Process -FilePath $bat -Verb RunAs
