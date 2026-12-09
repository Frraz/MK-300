# Atualiza o site (html/index.html) com o conteúdo dos arquivos .md desta pasta.
# Uso: clique com o botão direito > "Executar com o PowerShell"
#      ou no terminal:  powershell -ExecutionPolicy Bypass -File .\gerar-html.ps1
# Rode de novo sempre que editar ou acrescentar arquivos em docs/ ou templates/.

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $MyInvocation.MyCommand.Path

function Get-Grupo([string]$id) {
    if ($id -eq 'README') { return 'Começo' }
    if ($id -match '^0[0-3]') { return 'Começo' }
    if ($id -match '^0[4-9]|^1[0-1]') { return 'Recursos da pedaleira' }
    if ($id -match '^1[2-3]') { return 'Firmware e presets' }
    if ($id -match '^1[4-5]') { return 'Criar e organizar timbres' }
    if ($id -match '^1[6-9]|^fontes') { return 'Referência' }
    return 'Modelos para preencher'
}

function Get-Ordenado([string]$pasta) {
    # ordenação ordinal: "07-..." vem antes de "07a-..."
    $lista = [System.Collections.Generic.List[System.IO.FileInfo]](Get-ChildItem (Join-Path $raiz $pasta) -Filter *.md)
    $lista.Sort([Comparison[System.IO.FileInfo]] { param($x, $y) [string]::CompareOrdinal($x.Name, $y.Name) })
    return $lista
}

$arquivos = @()
$arquivos += Get-Item (Join-Path $raiz 'README.md')
$arquivos += Get-Ordenado 'docs'
$arquivos += Get-Ordenado 'templates'

$docs = @()
foreach ($a in $arquivos) {
    $texto = [IO.File]::ReadAllText($a.FullName, [Text.Encoding]::UTF8)
    $id = [IO.Path]::GetFileNameWithoutExtension($a.Name)
    $titulo = $id
    $m = [regex]::Match($texto, '(?m)^#\s+(.+)$')
    if ($m.Success) { $titulo = $m.Groups[1].Value.Trim() }
    if ($id -eq 'README') { $titulo = 'Início' }
    $docs += [pscustomobject]@{ id = $id; title = $titulo; group = (Get-Grupo $id); md = $texto }
}

$json = ConvertTo-Json -InputObject $docs -Depth 3 -Compress
$json = $json.Replace('</', '<\/')

# O site (html/index.html + html/assets/app.js) lê este arquivo.
$destino = Join-Path $raiz 'html\assets\docs-data.js'
$saida = "/* Gerado por gerar-html.ps1. Não edite à mão: edite os .md e rode o script. */`nwindow.MK_DOCS = $json;`n"
[IO.File]::WriteAllText($destino, $saida, (New-Object Text.UTF8Encoding($false)))
Write-Host ("Atualizado: {0}  ({1} documentos)" -f $destino, $docs.Count)
Write-Host "Abra html\index.html no navegador."
