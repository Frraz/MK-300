// Teste da página Pedaleira: ler o backup, comparar e montar um arquivo completo. Uso: com o app rodando.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { APP, URL_APP } from './comum.mjs';

const base = URL_APP.replace(/\/$/, '');
const pasta = path.join(APP, 'telas');
const nav = await chromium.launch();
const pg = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
let falhas = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg); if (!c) falhas++; };
pg.on('pageerror', (e) => { falhas++; console.log('ERRO: ' + e.message); });

await pg.goto(base + '/pedaleira', { waitUntil: 'networkidle' });

// O teste usa o backup de 08/12 00:29 (de ANTES de importar os 28): nele o 019 ainda não está na pedaleira.
const ANTIGO = 'backup/2026-12-08 00h29 MK300_AllPresets.adzh';
const PASTA_BK = path.join(APP, '..', 'dzh', 'backup');
const NOVO = fs.readdirSync(PASTA_BK).filter((x) => /^\d{4}-\d{2}-\d{2} \d{2}h\d{2} .*\.adzh$/.test(x)).sort().pop();
if (await pg.locator('select[name="backup"]').count()) await pg.selectOption('select[name="backup"]', ANTIGO);

// 0. passo 1: o backup aparece com data e hora, não com o nome do arquivo
const bkTxt = await pg.locator('.ped-backup .pb-titulo').textContent();
ok(/^Share all de \d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}/.test(bkTxt), 'backup em uso: ' + bkTxt);
ok(!/não grava|Os bloqueados/.test(await pg.locator('main').textContent()), 'sem os textos antigos ("não grava", "Os bloqueados")');

// 0b. passo 2: coluna "Na pedaleira" lida do backup
await pg.locator('.na-ped:not(.lendo)').first().waitFor();
const naPed = async (s) => (await pg.locator('#ped-' + s + ' .pl-ped').textContent()).trim();
ok(/Ainda não importado/.test(await naPed(19)), '019 aparece como ainda não importado (' + (await naPed(19)) + ')');
ok(/Igual à ficha|Diferente/.test(await naPed(9)), '009 aparece como igual ou diferente (' + (await naPed(9)) + ')');
ok((await pg.locator('.pl-banco').count()) >= 7, 'lista agrupada por banco');
const sug = pg.locator('.ped-sugestao');
if (await sug.count()) ok(/A montar/.test(await sug.textContent()), 'sugestão de marcar como montado (só com clique): ' + (await sug.textContent()).slice(0, 80));
else ok(true, 'sem sugestão de "montado" (nenhum preset igual a montar)');

// 1. ler o backup completo (seção do fim da página), pelo rótulo amigável
const backup = ANTIGO;
ok(/^Share all de/.test(await pg.locator('select[name="arquivo"] optgroup[label^="Backups"] option').first().textContent()), 'o select de leitura mostra "Share all de …"');
await pg.selectOption('select[name="arquivo"]', backup);
await pg.getByText(/Backup completo: 160 slots/).waitFor();
ok(/Ainda não importados: 019/.test(await pg.getByText(/Backup completo/).textContent()), 'slots 19+ aparecem como ainda não importados');
ok(true, 'backup lido: ' + (await pg.getByText(/Backup completo: 160 slots/).textContent()));
const shred = pg.locator('details.ped-item').filter({ hasText: '018 LD SHRED' });
ok(await shred.getByRole('row', { name: /Preset Vol/ }).count() === 1, '018 LD SHRED mostra a diferença do Preset Vol');
ok(/37/.test(await shred.getByRole('row', { name: /Preset Vol/ }).textContent()), '…com 37 na pedaleira');
await shred.scrollIntoViewIfNeeded();
await pg.screenshot({ path: path.join(pasta, 'teste-pedaleira-ler.png') });

// 2. montar arquivo completo com 19 e 20 (barra fixa + diálogo do app)
await pg.check('input[name="sel-19"]');
await pg.check('input[name="sel-20"]');
ok(/19–20/.test(await pg.locator('.ped-barra').textContent()), 'a barra mostra os slots 19–20');
await pg.locator('#ped-19').scrollIntoViewIfNeeded();
await pg.screenshot({ path: path.join(pasta, 'teste-pedaleira-barra.png') });
await pg.locator('.ped-barra').getByRole('button', { name: 'Montar arquivo completo' }).click();
await pg.locator('dialog.confirmar').getByRole('button', { name: 'Montar arquivo completo' }).click();
await pg.locator('.ped-resultado').waitFor();
const res = await pg.locator('.ped-resultado').textContent();
ok(/os outros 158 estão idênticos/.test(res), 'conferência: 158 slots idênticos');
const [dl] = await Promise.all([pg.waitForEvent('download'), pg.locator('.ped-resultado a.btn').click()]);
const f = await dl.path();
ok(fs.statSync(f).size === 71688, 'arquivo completo baixado com 71688 bytes');
await pg.locator('.ped-resultado').scrollIntoViewIfNeeded();
await pg.screenshot({ path: path.join(pasta, 'teste-pedaleira-lote.png') });

// 2b. guardar um Share all enviado como backup atual (o mais novo da pasta: deve dizer que já estava guardado)
{
  const antes = fs.readdirSync(PASTA_BK).length;
  await pg.goto(base + '/pedaleira', { waitUntil: 'networkidle' });
  await pg.setInputFiles('.ped-ler input[type=file]', path.join(PASTA_BK, NOVO));
  await pg.locator('.ped-guardar').waitFor();
  await pg.locator('.ped-guardar').getByRole('button', { name: 'Guardar como backup atual' }).click();
  await pg.locator('.ped-guardar [role=status]').waitFor();
  ok(/já estava guardado/.test(await pg.locator('.ped-guardar').textContent()), 'Guardar como backup atual: reconhece o Share all que já está na pasta (' + NOVO + ')');
  ok(fs.readdirSync(PASTA_BK).length === antes, 'nenhuma cópia repetida na pasta de backups');
}

// 3. baixar um avulso pela tela do preset
await pg.goto(base + '/presets/019', { waitUntil: 'networkidle' });
ok(/Arquivo .dzh pronto/.test(await pg.locator('.status-dzh').textContent()), 'a tela do preset mostra "Arquivo .dzh pronto"');
const [dl2] = await Promise.all([pg.waitForEvent('download'), pg.getByRole('button', { name: 'Baixar .dzh' }).click()]);
ok(fs.statSync(await dl2.path()).size === 448 && dl2.suggestedFilename() === '019-RF-THRASH.dzh', 'avulso 019-RF-THRASH.dzh com 448 bytes');

// 4. 021 IG CLEAN (Dtype Stereo 1/8D) sai pronto; o 025 (MW-808) aparece com "para conferir"
await pg.goto(base + '/presets/021', { waitUntil: 'networkidle' });
const [dl3] = await Promise.all([pg.waitForEvent('download'), pg.getByRole('button', { name: 'Baixar .dzh' }).click()]);
ok(fs.statSync(await dl3.path()).size === 448 && dl3.suggestedFilename() === '021-IG-CLEAN.dzh', '021 IG CLEAN (Dtype Stereo) baixa 448 bytes');
await pg.goto(base + '/pedaleira', { waitUntil: 'networkidle' });
const linha25 = pg.locator('#ped-25');
ok(/Pronto/.test(await linha25.innerText()) && /para conferir/.test(await linha25.innerText()), '025 BIF SOLO pronto, com itens para conferir (MW-808)');

// 5. fábrica: sem situação, sem .dzh
await pg.goto(base + '/presets/001', { waitUntil: 'networkidle' });
ok(await pg.locator('.fabrica-aviso').count() === 1 && await pg.getByRole('button', { name: 'Baixar .dzh' }).count() === 0, '001 (fábrica) só consulta: sem situação e sem Baixar .dzh');

await nav.close();
// limpa só o que este teste criou em dzh/gerados (nomes exatos)
const gerados = path.join(APP, '..', 'dzh', 'gerados');
const loteNome = (res.match(/MK300_AllPresets-[\w-]+\.adzh/) ?? [])[0];
for (const f of [loteNome, '019-RF-THRASH.dzh', '020-RF-ROCK90.dzh', '021-IG-CLEAN.dzh']) if (f && fs.existsSync(path.join(gerados, f))) fs.unlinkSync(path.join(gerados, f));
console.log(falhas ? `${falhas} falha(s)` : 'tudo certo');
process.exit(falhas ? 1 : 0);
