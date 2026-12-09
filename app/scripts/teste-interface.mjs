import { chromium } from 'playwright';
const U = 'http://127.0.0.1:5300';
const nav = await chromium.launch();
const pg = await nav.newPage({ viewport: { width: 1300, height: 900 } });
const erros = [];
pg.on('pageerror', (e) => erros.push(e.message));
pg.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const log = (...a) => console.log('-', ...a);

await pg.goto(U + '/presets/017/editar', { waitUntil: 'networkidle' });
const gain = pg.getByRole('slider', { name: 'Gain' }).first();
log('AMP Gain antes', await gain.getAttribute('aria-valuenow'));
await gain.focus();
for (let i = 0; i < 3; i++) await pg.keyboard.press('ArrowUp');
log('depois de 3x seta', await gain.getAttribute('aria-valuenow'), '|', await pg.locator('.ed-status').innerText());
await pg.keyboard.press('Shift+ArrowDown');
log('Shift+seta baixo', await gain.getAttribute('aria-valuenow'));
// arrastar
const box = await gain.boundingBox();
await pg.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await pg.mouse.down();
await pg.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 40, { steps: 5 });
await pg.mouse.up();
log('depois de arrastar 40px', await gain.getAttribute('aria-valuenow'));
await pg.locator('body').click({ position: { x: 5, y: 300 } });
await pg.keyboard.press('Control+z');
log('Ctrl+Z (desfaz o arraste)', await gain.getAttribute('aria-valuenow'));
// duplo clique e digitar
await gain.dblclick();
await pg.locator('.k-editar input').fill('250');
await pg.keyboard.press('Enter');
log('digitou 250 -> limitado a', await gain.getAttribute('aria-valuenow'));
// trocar modelo
await pg.getByRole('button', { name: /Trocar modelo/ }).click();
await pg.locator('.escolher input[type=search]').fill('Mesa');
const n = await pg.locator('.lista-modelos .modelo-op').count();
log('modelos AMP com "Mesa":', n);
await pg.locator('.lista-modelos .modelo-op').first().click();
log('aviso:', await pg.locator('.toast').innerText().catch(() => '(sem toast)'));
// bloco DLY: abrir e ver Time como lista
await pg.getByRole('button', { name: /^DLY/ }).click();
const time = pg.getByRole('slider', { name: 'Time' });
if (await time.count()) { log('DLY Time valuetext:', await time.getAttribute('aria-valuetext')); await time.focus(); await pg.keyboard.press('ArrowUp'); log('Time +1:', await time.getAttribute('aria-valuetext')); }
// sair sem salvar
await pg.getByRole('link', { name: 'Presets', exact: true }).click();
log('diálogo de saída aberto?', await pg.locator('dialog.confirmar[open]').count() === 1);
await pg.getByRole('button', { name: 'Continuar editando' }).click();
log('ainda no editor?', pg.url());
// Ctrl+K
await pg.keyboard.press('Control+k');
await pg.locator('.paleta input').fill('5150');
log('resultados para 5150:', await pg.locator('.paleta-lista [role=option]').count(), '|', await pg.locator('.paleta-lista [role=option]').first().innerText());
await pg.keyboard.press('Escape');
log('erros no console:', erros.length ? erros : 'nenhum');
await nav.close();
