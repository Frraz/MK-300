/* Guia MK-300: telas "da pedaleira" (Presets, Base de dados V076, Ajustes globais).
   Dados: assets/presets-data.js e assets/db-data.js, gerados por construir-site.js.
   app.js chama window.MK_PEDALEIRA(api) e recebe { views, searchItems, homeHTML, wireHome }. */
(function () {
  'use strict';

  window.MK_PEDALEIRA = function (api) {
    var esc = api.esc, norm = api.norm;
    var DATA = window.MK_PRESETS || { presets: [], bancos: {}, categorias: {} };
    var DB = window.MK_DB || null;
    var PRESETS = DATA.presets || [];
    var bySlot = {};
    PRESETS.forEach(function (p) { bySlot[p.slot] = p; });
    var ORDEM = DB ? DB.ordemCadeia : ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB', 'EQ', 'MOD', 'REV', 'DLY', 'VOL'];

    /* ---------------- utilidades ---------------- */
    var pad3 = function (n) { return ('00' + n).slice(-3); };
    function store(key, val) {
      try {
        if (val === undefined) { var s = localStorage.getItem('mk300-' + key); return s ? JSON.parse(s) : null; }
        localStorage.setItem('mk300-' + key, JSON.stringify(val));
      } catch (e) { return null; }
    }
    var STATUS = { montar: 'A montar', montado: 'Montado na pedaleira', aprovado: 'Aprovado ao vivo' };
    function statusOf(slot) { var s = store('status') || {}; return s[slot] || 'montar'; }
    function setStatus(slot, v) { var s = store('status') || {}; s[slot] = v; store('status', s); }

    function modelInfo(mod, tela) {
      if (!DB || !DB.modulos[mod]) return null;
      var l = DB.modulos[mod].modelos;
      for (var i = 0; i < l.length; i++) if (l[i].tela === tela) return l[i];
      return null;
    }
    var PS = {
      tela: ['ok', 'Conferido na tela do app'],
      aparelho: ['ok', 'Conferido no aparelho'],
      oficial: ['doc', 'Parâmetros do manual oficial; ainda não vistos na tela'],
      duvida: ['warn', 'A confirmar na tela']
    };
    function psBadge(ps) {
      var b = PS[ps] || PS.oficial;
      return '<span class="ps ps-' + b[0] + '">' + esc(b[1]) + '</span>';
    }
    var LEDCOR = { azul: 'var(--led-blue)', verde: 'var(--led-green)', vermelho: 'var(--led-red)', roxo: 'var(--led-purple)', laranja: 'var(--led-orange)', ciano: 'var(--led-cyan)' };
    function catColor(cat) {
      var c = DATA.categorias[cat];
      var map = { azul: 'var(--led-blue)', verde: 'var(--led-green)', vermelho: 'var(--led-red)', roxo: 'var(--led-purple)', laranja: 'var(--led-orange)', cinza: 'var(--ink-3)', vazio: 'var(--line)' };
      return c ? map[c.cor] || 'var(--line)' : 'var(--line)';
    }

    /* ---------------- ícones dos módulos (desenho próprio) ---------------- */
    var ICON = {
      WAH: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M10 7h4M10 10h4M10 13h4M10 16h4"/>',
      FX: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/>',
      GATE: '<path d="M3 15h4l2-8 2 12 2-6h8"/>',
      DS: '<circle cx="7" cy="9" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="17" cy="9" r="1.6"/><circle cx="7" cy="15" r="1.6"/><circle cx="12" cy="15" r="1.6"/><circle cx="17" cy="15" r="1.6"/>',
      AMP: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="16" cy="12" r="1.3"/>',
      CAB: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="9" r="2.5"/><circle cx="12" cy="16" r="2.5"/>',
      EQ: '<path d="M6 4v16M12 4v16M18 4v16"/><circle cx="6" cy="14" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="18" cy="15" r="2"/>',
      MOD: '<circle cx="10" cy="12" r="6"/><circle cx="14" cy="12" r="6"/>',
      REV: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9" stroke-dasharray="2 2.5"/>',
      DLY: '<circle cx="7" cy="12" r="4.5"/><circle cx="14" cy="12" r="3.2" stroke-dasharray="2 2"/><circle cx="19.5" cy="12" r="2" stroke-dasharray="1.5 1.5"/>',
      VOL: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M10 15h4M10 18h4"/>'
    };
    function icon(mod) { return '<svg class="mi" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[mod] || '') + '</svg>'; }
    var MODNOME = {
      WAH: 'Wah', FX: 'Efeitos', GATE: 'Gate', DS: 'Drive', AMP: 'Amplificador', CAB: 'Gabinete',
      EQ: 'Equalizador', MOD: 'Modulação', REV: 'Reverb', DLY: 'Delay', VOL: 'Volume'
    };

    /* ---------------- knob ---------------- */
    function fracOf(mod, param, v) {
      if (typeof v === 'string') {
        if (mod === 'CAB' && param === 'High Cut') { var k = parseFloat(v); return Math.max(0, Math.min(1, (Math.log(k) - Math.log(2)) / (Math.log(20) - Math.log(2)))); }
        return null;
      }
      if (mod === 'EQ') return { bi: (Math.max(-12, Math.min(12, v)) + 12) / 24 };
      if (param === 'Semi') return { bi: (v + 24) / 48 };
      if (mod === 'CAB' && param === 'Low Cut') return Math.max(0, Math.min(1, (Math.log(v) - Math.log(20)) / (Math.log(1000) - Math.log(20))));
      if (mod === 'MOD' && param === 'Speed') return Math.min(1, v / 10);
      return Math.max(0, Math.min(1, v / 100));
    }
    function showVal(mod, param, v) {
      if (mod === 'EQ') return (v > 0 ? '+' : '') + Number(v).toFixed(1);
      if (param === 'Semi') return (v > 0 ? '+' : '') + v;
      if (mod === 'MOD' && param === 'Speed') return Number(v).toFixed(1);
      return String(v);
    }
    function unitOf(mod, param) {
      if (mod === 'EQ') return 'dB';
      if (mod === 'CAB' && param === 'Low Cut') return 'Hz';
      if (param === 'Semi') return 'semitons';
      return '';
    }
    function pt(a, r) { var rad = a * Math.PI / 180; return (50 + r * Math.cos(rad)).toFixed(2) + ' ' + (50 + r * Math.sin(rad)).toFixed(2); }
    function arcPath(a0, a1, r) {
      if (a1 < a0) { var t = a0; a0 = a1; a1 = t; }
      if (a1 - a0 < 0.5) a1 = a0 + 0.5;
      return 'M' + pt(a0, r) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + pt(a1, r);
    }
    function knob(mod, param, v) {
      var has = v !== undefined && v !== null;
      var R = 38, A0 = 135, SW = 270;
      var track = '<path class="k-track" d="' + arcPath(A0, A0 + SW, R) + '"/>';
      var val = '', dot = '', txt, cls = 'knob';
      if (!has) {
        cls += ' k-def';
        txt = '<text x="50" y="55" class="k-v k-small">padrão</text>';
      } else {
        var f = fracOf(mod, param, v), shown = showVal(mod, param, v);
        if (f === null) {
          cls += ' k-text';
        } else if (typeof f === 'object') {
          var a = A0 + SW * f.bi;
          val = '<path class="k-val" d="' + arcPath(270, a, R) + '"/>';
          dot = '<circle class="k-dot" cx="' + pt(a, R).split(' ')[0] + '" cy="' + pt(a, R).split(' ')[1] + '" r="5"/>';
        } else {
          var b = A0 + SW * f;
          val = '<path class="k-val" d="' + arcPath(A0, b, R) + '"/>';
          dot = '<circle class="k-dot" cx="' + pt(b, R).split(' ')[0] + '" cy="' + pt(b, R).split(' ')[1] + '" r="5"/>';
        }
        txt = '<text x="50" y="' + (shown.length > 4 ? 55 : 57) + '" class="k-v' + (shown.length > 4 ? ' k-small' : '') + '">' + esc(shown) + '</text>';
      }
      var u = has ? unitOf(mod, param) : '';
      var aria = param + ': ' + (has ? showVal(mod, param, v) + (u ? ' ' + u : '') : 'deixe no padrão');
      return '<figure class="' + cls + '" role="img" aria-label="' + esc(aria) + '"><svg viewBox="0 0 100 100" aria-hidden="true">' +
        '<circle class="k-cap" cx="50" cy="50" r="27"/>' + track + val + dot + txt + '</svg>' +
        '<figcaption>' + esc(param) + (u ? ' <small>' + u + '</small>' : '') + '</figcaption></figure>';
    }

    /* ---------------- peças da tela do preset ---------------- */
    function chainHTML(p, linkable) {
      var rows = [ORDEM.slice(0, 5), ORDEM.slice(5, 10), ORDEM.slice(10)];
      return '<div class="pchain" aria-label="Cadeia de efeitos, na ordem do app">' + rows.map(function (row, ri) {
        return '<div class="pchain-row r' + ri + '">' + row.map(function (mod, i) {
          var m = p.modulos[mod] || {};
          var tag = linkable && m.on ? 'a href="#mod-' + mod + '"' : 'span';
          var close = linkable && m.on ? 'a' : 'span';
          return (i ? '<span class="arrow" aria-hidden="true"></span>' : '') +
            '<' + tag + ' class="tile m-' + mod + (m.on ? ' on' : '') + '" title="' + esc(mod + (m.modelo ? ': ' + m.modelo : '') + (m.on ? ' (ligado)' : ' (desligado)')) + '">' +
            icon(mod) + '<span class="tl">' + mod + '</span><span class="sr">' + (m.on ? ' ligado' : ' desligado') + '</span></' + close + '>';
        }).join('') + '</div>';
      }).join('') + '</div>';
    }
    function miniChain(p) {
      return '<span class="mini-chain" aria-hidden="true">' + ORDEM.map(function (mod) {
        var m = p.modulos[mod] || {};
        return '<i class="m-' + mod + (m.on ? ' on' : '') + '"></i>';
      }).join('') + '</span>';
    }
    function bar(label, value, frac, help) {
      return '<div class="pbar"><div class="pbar-track"><span class="pbar-fill" style="width:' + Math.round(frac * 100) + '%"></span>' +
        '<span class="pbar-l">' + esc(label) + '</span><span class="pbar-v">' + esc(String(value)) + '</span></div>' +
        '<p class="pbar-help">' + help + '</p></div>';
    }
    function panFrac(pan) {
      var m = String(pan).match(/^([LR])(\d+)$/);
      if (!m) return 0.5;
      return m[1] === 'L' ? 0.5 - m[2] / 100 : 0.5 + m[2] / 100;
    }
    function moduleCard(mod, m) {
      var info = modelInfo(mod, m.modelo) || { params: Object.keys(m.p || {}), ps: 'oficial' };
      var params = info.params.slice();
      Object.keys(m.p || {}).forEach(function (k) { if (params.indexOf(k) === -1) params.push(k); });
      var ref = info.referencia || info.base || '';
      return '<section class="mcard m-' + mod + '" id="mod-' + mod + '" aria-labelledby="mt-' + mod + '">' +
        '<header class="mcard-h"><span class="mchip">' + icon(mod) + '</span>' +
        '<h3 id="mt-' + mod + '"><span class="mname">' + mod + '</span><span class="sr"> · </span><span class="mdesc">' + esc(MODNOME[mod] || '') + '</span></h3>' +
        '<span class="model" translate="no">' + esc(m.modelo) + '</span>' +
        '<span class="switch on" role="img" aria-label="Ligado"><i></i></span></header>' +
        '<div class="knobs">' + params.map(function (k) { return knob(mod, k, (m.p || {})[k]); }).join('') + '</div>' +
        '<footer class="mcard-f">' + psBadge(info.ps) + (ref ? '<span class="ref">Modelo de: ' + esc(ref) + '</span>' : '') +
        (info.tipo === 'captura' ? '<span class="ref">Captura: sem Tone; neutro = 50 · Reso 0 · Bright 100</span>' : '') + '</footer></section>';
    }

    var CTRL_ORDER = ['Pedal 1 A', 'Pedal 1 B', 'KNOB1', 'KNOB2', 'KNOB3', 'CtrlA', 'CtrlB'];
    function controlsHTML(c) {
      return '<dl class="ctrls">' + CTRL_ORDER.filter(function (k) { return c[k]; }).map(function (k) {
        return '<div class="ctrl"><dt><span class="key" translate="no">' + esc(k) + '</span></dt><dd>' + esc(c[k]) + '</dd></div>';
      }).join('') + '</dl>';
    }

    /* ---------------- modo montagem ---------------- */
    function steps(p) {
      var s = [];
      s.push('Na pedaleira ou no app, vá para o banco ' + p.banco + ' e escolha o preset ' + p.letra + ' (' + pad3(p.slot) + ').');
      s.push('Preset Vol ' + p.vol + ', Pan ' + p.pan + ', BPM ' + p.bpm + '.');
      var off = [];
      ORDEM.forEach(function (mod) {
        var m = p.modulos[mod];
        if (!m.on) { off.push(mod); return; }
        var vals = Object.keys(m.p || {}).map(function (k) { return k + ' ' + showVal(mod, k, m.p[k]) + (unitOf(mod, k) === 'Hz' ? ' Hz' : unitOf(mod, k) === 'dB' ? ' dB' : ''); }).join(', ');
        s.push(mod + ': escolha ' + m.modelo + ', ligue o bloco e ajuste ' + (vals || 'nada (deixe no padrão)') + '. O que não estiver na lista fica no padrão.');
      });
      if (off.length) s.push('Desligue: ' + off.join(', ') + '.' + (p.modulos.WAH && p.modulos.WAH.modelo && !p.modulos.WAH.on ? ' No WAH, deixe o modelo ' + p.modulos.WAH.modelo + ' escolhido (o pedal liga quando precisar).' : ''));
      s.push('Controles (tela CTRL): ' + CTRL_ORDER.filter(function (k) { return p.controles[k]; }).map(function (k) { return k + ' = ' + p.controles[k]; }).join('; ') + '.');
      s.push('Nome ' + p.nome + ' e LED ' + p.led + '. Toque em Save.');
      s.push('Toque no volume real e compare com a descrição. Anote o que mudou.');
      return s;
    }
    function buildSteps(p) {
      var key = 'passos-' + p.slot, done = store(key) || [];
      var list = steps(p);
      return '<ol class="steps">' + list.map(function (t, i) {
        var id = 'st-' + p.slot + '-' + i;
        return '<li><input type="checkbox" id="' + id + '" data-i="' + i + '"' + (done.indexOf(i) > -1 ? ' checked' : '') + '><label for="' + id + '">' + esc(t) + '</label></li>';
      }).join('') + '</ol>';
    }

    /* ---------------- VIEW: lista de presets ---------------- */
    function bankRange(b) { var f = (b - 1) * 4 + 1; return pad3(f) + '–' + pad3(f + 3); }

    function mapHTML() {
      var cells = '';
      for (var b = 1; b <= 40; b++) {
        var info = DATA.bancos[b] || { categoria: 'livre', titulo: 'Livre' };
        var dots = '';
        for (var k = 0; k < 4; k++) {
          var slot = (b - 1) * 4 + 1 + k, p = bySlot[slot];
          if (p) {
            var st = statusOf(slot);
            dots += '<i class="d st-' + st + '" style="--c:' + (LEDCOR[p.led] || 'var(--ink-3)') + '" title="' + pad3(slot) + ' ' + esc(p.nome) + ': ' + STATUS[st] + '"></i>';
          } else dots += '<i class="d none"></i>';
        }
        var has = PRESETS.some(function (p) { return p.banco === b; });
        var tag = has ? 'a href="#bank-' + b + '"' : 'div';
        cells += '<' + tag + ' class="bk' + (has ? ' has' : '') + ' cat-' + info.categoria + '" style="--bc:' + catColor(info.categoria) + '">' +
          '<span class="bn">' + b + '</span><span class="br">' + bankRange(b) + '</span><span class="dots">' + dots + '</span>' +
          '<span class="sr">' + esc(info.titulo) + '</span></' + (has ? 'a' : 'div') + '>';
      }
      var cats = Object.keys(DATA.categorias).map(function (c) {
        return '<li style="--bc:' + catColor(c) + '"><i></i>' + esc(DATA.categorias[c].nome) + '</li>';
      }).join('');
      return '<nav class="bankmap" aria-label="Os 40 bancos da pedaleira">' + cells + '</nav>' +
        '<ul class="bk-legend" aria-label="Legenda das cores">' + cats +
        '<li class="lg-st"><i class="d st-montar"></i>a montar</li><li class="lg-st"><i class="d st-montado"></i>montado</li><li class="lg-st"><i class="d st-aprovado"></i>aprovado</li></ul>';
    }

    function presetCard(p) {
      var st = statusOf(p.slot);
      var amp = p.modulos.AMP && p.modulos.AMP.on ? p.modulos.AMP.modelo : '';
      return '<li class="pc" data-cat="' + p.categoria + '" data-hay="' + esc(norm([p.nome, p.resumo, (p.tags || []).join(' '), amp, p.musica ? p.musica.titulo + ' ' + p.musica.artista : ''].join(' '))) + '">' +
        '<a href="#/presets/' + pad3(p.slot) + '" style="--c:' + (LEDCOR[p.led] || 'var(--ink-3)') + '">' +
        '<span class="pc-top"><span class="pc-slot"><b>' + pad3(p.slot) + '</b> ' + p.letra + '</span><span class="st-pill st-' + st + '">' + STATUS[st] + '</span></span>' +
        '<span class="lcd" translate="no"><span class="led"></span>' + esc(p.nome) + '</span>' +
        '<span class="pc-r">' + esc(p.resumo) + '</span>' +
        '<span class="pc-b">' + miniChain(p) + (amp ? '<span class="pc-amp" translate="no">' + esc(amp) + '</span>' : '') + '</span></a></li>';
    }

    function viewPresets(view, arg) {
      if (arg && /^\d{1,3}$/.test(arg) && bySlot[+arg]) return viewPreset(view, bySlot[+arg]);
      var bancos = {};
      PRESETS.forEach(function (p) { (bancos[p.banco] = bancos[p.banco] || []).push(p); });
      var backup = store('backup-fabrica');
      var cats = Object.keys(DATA.categorias).filter(function (c) { return PRESETS.some(function (p) { return p.categoria === c; }); });
      var html = '<article class="tool presets-page">' +
        '<header class="tool-head"><h1>Meus presets</h1>' +
        '<p>Os timbres organizados por banco, do jeito que aparecem na pedaleira. Abra um preset para ver cada bloco e cada knob com o valor, e use o modo montagem para digitar na MK-300 passo a passo.</p></header>' +
        (backup ? '' : '<div class="callout warn backup"><p><strong>Antes de gravar os bancos 3 a 8:</strong> eles substituem os presets de fábrica 009 a 032. No editor ou no app, use <em>Share all presets</em> e guarde o arquivo como backup. Os de fábrica também podem ser restaurados pelo editor.</p>' +
          '<label class="chk"><input type="checkbox" id="bkpChk"> Já fiz o backup</label></div>') +
        '<section aria-labelledby="map-t"><h2 id="map-t" class="tool-h2">Mapa dos 40 bancos</h2>' + mapHTML() + '</section>' +
        '<div class="filters" role="search"><label class="fsearch"><span class="sr">Filtrar presets</span>' +
        '<input id="pFilter" name="filtro-presets" type="search" placeholder="Filtrar: clean, Slipknot, Marshall, solo…" autocomplete="off"></label>' +
        '<div class="chips" role="group" aria-label="Categorias"><button type="button" class="chip" aria-pressed="true" data-cat="">Todos</button>' +
        cats.map(function (c) { return '<button type="button" class="chip" aria-pressed="false" data-cat="' + c + '" style="--bc:' + catColor(c) + '">' + esc(DATA.categorias[c].nome) + '</button>'; }).join('') +
        '</div></div>' +
        Object.keys(bancos).sort(function (a, b) { return a - b; }).map(function (b) {
          var info = DATA.bancos[b] || {};
          var cat = DATA.categorias[info.categoria] || {};
          return '<section class="bank-sec" id="bank-' + b + '" style="--bc:' + catColor(info.categoria) + '" aria-labelledby="bt-' + b + '">' +
            '<header><h2 id="bt-' + b + '"><span class="bnum">Banco ' + b + '</span> ' + esc(info.titulo || '') + '</h2><span class="brng">' + bankRange(+b) + '</span>' +
            (cat.desc ? '<p>' + esc(cat.desc) + '</p>' : '') + '</header>' +
            '<ul class="pcards">' + bancos[b].map(presetCard).join('') + '</ul></section>';
        }).join('') +
        '<p class="empty" id="pEmpty" hidden>Nenhum preset com esse filtro. Limpe a busca ou escolha "Todos".</p>' +
        '<section class="free-note"><h2 class="tool-h2">Bancos livres</h2><p>Os bancos 9 a 40 (presets 033 a 160) estão livres para as próximas músicas. Para criar um preset novo, peça para eu montar e ele entra aqui já conferido contra a base V076.</p></section>' +
        '</article>';
      view.innerHTML = html;

      var chk = document.getElementById('bkpChk');
      if (chk) chk.addEventListener('change', function () { if (chk.checked) { store('backup-fabrica', true); chk.closest('.backup').remove(); } });
      var input = document.getElementById('pFilter'), cat = '';
      function apply() {
        var q = norm(input.value).split(/\s+/).filter(Boolean), any = false;
        view.querySelectorAll('.pc').forEach(function (li) {
          var ok = (!cat || li.dataset.cat === cat) && q.every(function (w) { return li.dataset.hay.indexOf(w) > -1; });
          li.hidden = !ok; if (ok) any = true;
        });
        view.querySelectorAll('.bank-sec').forEach(function (s) { s.hidden = !s.querySelector('.pc:not([hidden])'); });
        document.getElementById('pEmpty').hidden = any;
      }
      input.addEventListener('input', apply);
      view.querySelectorAll('.chip').forEach(function (b) {
        b.addEventListener('click', function () {
          cat = b.dataset.cat;
          view.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          apply();
        });
      });
      view.querySelectorAll('.bankmap a').forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var t = document.querySelector(a.getAttribute('href'));
          if (t) { t.scrollIntoView({ behavior: api.reduceMotion ? 'auto' : 'smooth', block: 'start' }); t.classList.add('flash'); setTimeout(function () { t.classList.remove('flash'); }, 1200); }
        });
      });
      return { title: 'Meus presets' };
    }

    /* ---------------- VIEW: um preset ---------------- */
    function viewPreset(view, p) {
      var i = PRESETS.indexOf(p), prev = PRESETS[i - 1], next = PRESETS[i + 1];
      var st = statusOf(p.slot);
      var info = DATA.bancos[p.banco] || {};
      var on = ORDEM.filter(function (m) { return p.modulos[m] && p.modulos[m].on; });
      var off = ORDEM.filter(function (m) { return !(p.modulos[m] && p.modulos[m].on); });
      var html = '<article class="tool preset-page" style="--c:' + (LEDCOR[p.led] || 'var(--ink-3)') + '">' +
        '<nav class="crumbs" aria-label="Você está em"><a href="#/presets">Presets</a><span aria-hidden="true">/</span>' +
        '<a href="#/presets" data-bank="' + p.banco + '">Banco ' + p.banco + ' · ' + esc(info.titulo || '') + '</a><span aria-hidden="true">/</span><span aria-current="page">' + pad3(p.slot) + '</span></nav>' +

        '<header class="screen-head">' +
        '<div class="display" translate="no"><span class="led"></span><span class="ds-slot">[' + pad3(p.slot) + ']</span> <span class="ds-name">' + esc(p.nome) + '</span>' +
        '<span class="ds-pos">Banco ' + p.banco + ' · ' + p.letra + '</span></div>' +
        '<h1 class="sr">' + pad3(p.slot) + ' ' + esc(p.nome) + '</h1>' +
        '<p class="screen-sum">' + esc(p.resumo) + '</p>' +
        (p.musica ? '<p class="meta-line"><b>Música:</b> ' + esc(p.musica.titulo) + ', ' + esc(p.musica.artista) + '</p>' : '') +
        (p.referencia ? '<p class="meta-line"><b>Referência:</b> ' + esc(p.referencia) + '</p>' : '') +
        (p.afinacao ? '<p class="meta-line tune"><b>Afinação:</b> ' + esc(p.afinacao) + '</p>' : '') +
        '<div class="status-seg" role="group" aria-label="Situação deste preset">' + Object.keys(STATUS).map(function (k) {
          return '<button type="button" aria-pressed="' + (k === st) + '" data-st="' + k + '" class="st-' + k + '">' + STATUS[k] + '</button>';
        }).join('') + '</div>' +
        '<div class="actions"><button type="button" class="btn primary" id="buildBtn" aria-expanded="false" aria-controls="buildBox">Montar na pedaleira</button>' +
        '<button type="button" class="btn" id="printBtn">Imprimir</button></div>' +
        '</header>' +

        '<section class="build" id="buildBox" hidden aria-labelledby="build-t"><h2 id="build-t" class="tool-h2">Modo montagem</h2>' +
        '<p>Siga na ordem com a pedaleira na mão. Cada passo marcado fica salvo neste navegador.</p>' +
        '<div class="build-prog"><span id="buildBar"></span></div>' + buildSteps(p) + '</section>' +

        '<section class="screen" aria-labelledby="scr-t"><h2 id="scr-t" class="sr">Tela do preset</h2>' +
        '<div class="bars">' +
        bar('Preset Vol', p.vol, p.vol / 100, 'Volume deste preset. Use para igualar os timbres: bases em 60, solos 2–3 dB acima (65–68).') +
        bar('Pan', p.pan, panFrac(p.pan), 'Posição no estéreo (esquerda/direita). Deixe em C (centro), principalmente em PA mono ou amp único.') +
        bar('BPM', p.bpm, Math.min(1, (p.bpm - 40) / 200), 'Andamento do preset: define o tempo dos delays e modulações com Sync On. Pise TAP no andamento da música.') +
        '</div>' + chainHTML(p, true) + '</section>' +

        '<section class="mods" aria-label="Blocos ligados">' + on.map(function (m) { return moduleCard(m, p.modulos[m]); }).join('') +
        '<div class="offlist"><h3>Desligados</h3><p>' + off.map(function (m) {
          var x = p.modulos[m];
          return '<span class="offm m-' + m + '">' + m + (x.modelo ? ' <small translate="no">(' + esc(x.modelo) + ' no pedal)</small>' : '') + '</span>';
        }).join(' ') + '</p></div></section>' +

        '<div class="preset-notes">' +
        '<section aria-labelledby="ct-t"><h2 id="ct-t" class="tool-h2">Controles</h2>' + controlsHTML(p.controles) + '</section>' +
        '<section aria-labelledby="pq-t"><h2 id="pq-t" class="tool-h2">Por que assim</h2><ul class="why">' + p.porque.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>' +
        (p.ajustes && p.ajustes.length ? '<section aria-labelledby="aj-t"><h2 id="aj-t" class="tool-h2">Ajustes rápidos</h2><div class="table-wrap"><table class="fixes"><thead><tr><th>Se…</th><th>Faça</th></tr></thead><tbody>' +
          p.ajustes.map(function (a) { return '<tr><td>' + esc(a[0]) + '</td><td>' + esc(a[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></section>' : '') +
        (p.fontes && p.fontes.length ? '<section aria-labelledby="ft-t"><h2 id="ft-t" class="tool-h2">Fontes</h2><ul class="srcs">' + p.fontes.map(function (f) {
          return '<li><a href="' + esc(f.u) + '" target="_blank" rel="noopener">' + esc(f.t) + '</a></li>';
        }).join('') + '</ul></section>' : '') +
        '</div>' +

        '<nav class="pager" aria-label="Presets vizinhos">' +
        (prev ? '<a class="prev" href="#/presets/' + pad3(prev.slot) + '"><small>Anterior</small><strong>' + pad3(prev.slot) + ' ' + esc(prev.nome) + '</strong></a>' : '') +
        (next ? '<a class="next" href="#/presets/' + pad3(next.slot) + '"><small>Próximo</small><strong>' + pad3(next.slot) + ' ' + esc(next.nome) + '</strong></a>' : '') +
        '</nav></article>';
      view.innerHTML = html;

      // situação
      view.querySelectorAll('.status-seg button').forEach(function (b) {
        b.addEventListener('click', function () {
          setStatus(p.slot, b.dataset.st);
          view.querySelectorAll('.status-seg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        });
      });
      // montagem
      var box = document.getElementById('buildBox'), btn = document.getElementById('buildBtn'), barEl = document.getElementById('buildBar');
      function prog() {
        var cs = box.querySelectorAll('input'), n = 0, done = [];
        cs.forEach(function (c) { if (c.checked) { n++; done.push(+c.dataset.i); } });
        store('passos-' + p.slot, done);
        barEl.style.width = Math.round(n / cs.length * 100) + '%';
        if (n === cs.length && statusOf(p.slot) === 'montar') {
          setStatus(p.slot, 'montado');
          view.querySelectorAll('.status-seg button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.st === 'montado'); });
        }
      }
      box.addEventListener('change', prog);
      prog();
      btn.addEventListener('click', function () {
        var open = box.hidden;
        box.hidden = !open; btn.setAttribute('aria-expanded', open);
        btn.textContent = open ? 'Fechar montagem' : 'Montar na pedaleira';
        if (open) box.scrollIntoView({ behavior: api.reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
      document.getElementById('printBtn').addEventListener('click', function () { box.hidden = false; window.print(); });
      view.querySelectorAll('.pchain a').forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var t = document.getElementById(a.getAttribute('href').slice(1));
          if (t) { t.scrollIntoView({ behavior: api.reduceMotion ? 'auto' : 'smooth', block: 'start' }); t.classList.add('flash'); setTimeout(function () { t.classList.remove('flash'); }, 1200); }
        });
      });
      var bl = view.querySelector('[data-bank]');
      if (bl) bl.addEventListener('click', function (e) {
        e.preventDefault(); location.hash = '#/presets';
        setTimeout(function () { var t = document.getElementById('bank-' + p.banco); if (t) t.scrollIntoView(); }, 30);
      });
      return { title: pad3(p.slot) + ' ' + p.nome };
    }

    /* ---------------- VIEW: base de dados ---------------- */
    function viewBase(view, arg) {
      if (!DB) { view.innerHTML = '<p>Base não encontrada. Rode <code>atualizar-site.cmd</code> na pasta MK-300.</p>'; return { title: 'Base de dados' }; }
      var mod = ORDEM.indexOf(arg) > -1 ? arg : 'AMP';
      var html = '<article class="tool base-page">' +
        '<header class="tool-head"><h1>Base de dados V076</h1>' +
        '<p>Tudo o que existe na sua MK-300 com o firmware V076, conferido nos prints do app. Os nomes estão escritos como aparecem na tela. Quando um parâmetro só aparece no manual, ele vem marcado.</p></header>' +
        '<nav class="modtabs" aria-label="Módulos">' + ORDEM.map(function (m) {
          return '<a href="#/base/' + m + '" class="mtab m-' + m + (m === mod ? ' on' : '') + '"' + (m === mod ? ' aria-current="page"' : '') + '>' + icon(m) +
            '<span>' + m + '</span><small>' + DB.modulos[m].contagem.encontrado + '</small></a>';
        }).join('') + '</nav>';
      var M = DB.modulos[mod];
      html += '<section class="base-mod m-' + mod + '"><header><h2>' + mod + ' <span>' + esc(MODNOME[mod]) + '</span></h2>' +
        '<p>' + M.contagem.encontrado + ' modelos' + (M.nota ? '. ' + esc(M.nota) : '') + '</p>' +
        (M.paramsComunsNota ? '<p class="muted">' + esc(M.paramsComunsNota) + '</p>' : '') + '</header>' +
        '<label class="fsearch"><span class="sr">Filtrar modelos</span><input id="mFilter" name="filtro-modelos" type="search" placeholder="Filtrar ' + mod + ': nome, marca, referência…" autocomplete="off"></label>' +
        '<div class="table-wrap"><table class="mtable"><thead><tr><th>Na tela</th><th>Referência</th><th>Parâmetros, na ordem da tela</th><th>Situação</th></tr></thead><tbody>' +
        M.modelos.map(function (m) {
          var usado = PRESETS.filter(function (p) { return p.modulos[mod] && p.modulos[mod].modelo === m.tela; }).map(function (p) { return '<a href="#/presets/' + pad3(p.slot) + '">' + pad3(p.slot) + '</a>'; });
          return '<tr data-hay="' + esc(norm([m.tela, m.nome, m.referencia || '', m.base || '', m.tipo || ''].join(' '))) + '">' +
            '<td><span class="mtag" translate="no">' + esc(m.tela) + '</span>' + (usado.length ? '<span class="used">nos presets ' + usado.join(', ') + '</span>' : '') + '</td>' +
            '<td>' + esc(m.referencia || m.base || '') + (m.tipo ? ' <small class="muted">(' + esc(m.tipo === 'MW' ? 'white-box MW' : m.tipo) + ')</small>' : '') + '</td>' +
            '<td>' + m.params.map(function (x) { return '<span class="pchip">' + esc(x) + '</span>'; }).join('') +
            (m.padrao ? '<div class="muted small">Padrão: ' + esc(m.padrao) + '</div>' : '') + (m.nota ? '<div class="muted small">' + esc(m.nota) + '</div>' : '') + '</td>' +
            '<td>' + psBadge(m.ps) + '</td></tr>';
        }).join('') + '</tbody></table></div></section>' +
        '<p class="muted">Lista completa com observações e a lista de prints que ainda faltam: <a href="#/18-base-de-dados-mk300">doc 18</a>.</p></article>';
      view.innerHTML = html;
      var inp = document.getElementById('mFilter');
      inp.addEventListener('input', function () {
        var q = norm(inp.value).split(/\s+/).filter(Boolean);
        view.querySelectorAll('.mtable tbody tr').forEach(function (tr) { tr.hidden = !q.every(function (w) { return tr.dataset.hay.indexOf(w) > -1; }); });
      });
      return { title: 'Base de dados V076 · ' + mod };
    }

    /* ---------------- VIEW: ajustes globais ---------------- */
    var GLOBAIS = [
      {
        t: 'Na tela de cada preset', id: 'preset', itens: [
          ['Preset Vol', '0–100', 'O volume deste preset. Serve para igualar os timbres entre si.', 'Bases em 60, solos em 65–68 (2–3 dB acima). Iguale tocando no volume real.'],
          ['Pan', 'L … C … R', 'Coloca o som mais para a esquerda ou para a direita no estéreo.', 'Deixe em C. Só faz sentido mexer se você usa as duas saídas (L e R) em estéreo.'],
          ['BPM', 'número, com TAP', 'O andamento do preset. Ele muda o som quando um delay ou modulação está com Sync On: o "1/4" do delay segue este BPM.', 'Não muda nada nos presets sem Sync. Nos que têm delay sincronizado, pise TAP no andamento da música.']
        ]
      },
      {
        t: 'Glob → TAIL', id: 'tail', itens: [
          ['Delay', 'OFF / Auto / Force', 'O que acontece com as repetições do delay quando você troca de preset ou desliga o bloco.', 'Auto. As repetições terminam naturalmente em vez de cortar.'],
          ['Reverb', 'OFF / Auto / Force', 'O mesmo, para o reverb.', 'Auto. Essencial na igreja: o pad não "corta" ao trocar de parte.']
        ]
      },
      {
        t: 'Glob → PEDAL-1 e PEDAL-2', id: 'pedal', itens: [
          ['A/B Convert', 'OFF / ON', 'Liga o toe switch: pisar forte na ponta do Pedal 1 alterna entre A e B.', 'ON (padrão de fábrica). Seus presets usam A = volume e B = wah; sem isso o toe switch não funciona.'],
          ['Sync', 'OFF / ON', 'ON: ao trocar de preset, a pedaleira lê na hora a posição real do pedal. OFF: vale o valor salvo no preset até você mexer no pedal.', 'OFF (padrão). Ligue se você deixa o pedal como volume geral e quer que o volume não "pule" ao trocar de preset.'],
          ['Pedal State', 'A / B', 'Atalho para alternar A/B no preset atual. Não é uma configuração global.', 'Não precisa mexer.'],
          ['P1 / P2 Toe Switch', 'None / Resume / Disable', 'O que acontece com os blocos ao alternar A/B. Resume liga o bloco do novo estado e devolve o anterior ao estado salvo no preset.', 'Resume (padrão): em B o wah liga e o volume continua ligado; voltando para A, o wah desliga.']
        ]
      },
      {
        t: 'Glob → OTHER', id: 'other', itens: [
          ['RCH', 'Nor / Dry / NoCAB', 'O que sai pelo canal direito (R). Nor = estéreo normal; Dry = R sai seco; NoCAB = R sai sem o CAB.', 'Nor. Os outros servem para mandar um sinal separado para gravar ou para um amp de verdade.'],
          ['USB Audio', 'NOR / NO / RESAMPLE / DRY', 'Como o áudio do USB funciona. NOR = o áudio do celular/PC volta junto com a guitarra; NO = sem esse retorno; RESAMPLE = re-amp; DRY = você ouve com efeito e grava seco.', 'NOR com o celular. NO para gravar na DAW (evita ouvir em dobro).'],
          ['BT&USB VOL', '0–100', 'Volume da música que chega por Bluetooth/USB (backing tracks).', 'Ajuste para a música de fundo ficar abaixo da guitarra.'],
          ['USB REC VOL', '0–100 (50 = 0 dB)', 'Volume da gravação pelo USB.', '50. Mude só se a gravação ficar baixa ou estourando.']
        ]
      },
      {
        t: 'Aba EQ (EQ global)', id: 'eq', itens: [
          ['EQ global', 'liga/desliga · LC · HC · 4 bandas (Freq · Q · Gain)', 'Um equalizador no fim de tudo, que vale para todos os presets. Serve para corrigir o lugar (PA, fone, amp), não o timbre.', 'Comece desligado. Se em algum lugar tudo soar embolado ou agudo, ligue e corrija lá: ex.: LC em 80 Hz, ou uma banda em 4.0k com −2 dB. Exporte cada ajuste (Share EQ) com o nome do lugar.']
        ]
      },
      {
        t: 'Looper e Drum', id: 'looper', itens: [
          ['Looper', 'Rec/Play Vol · Auto Rec · POS · Drum Sync', 'Gravador de loop para praticar por cima.', 'Padrão. POS = HEAD se quiser que o loop passe pelo timbre do preset atual.'],
          ['Drum', 'VOL · Drum BPM · Bpm Sync', 'Bateria eletrônica. Tem BPM próprio; com Bpm Sync on, segue o BPM do preset.', 'Para praticar: Bpm Sync on, assim o delay e a bateria andam juntos.']
        ]
      }
    ];
    function viewGlobais(view) {
      var html = '<article class="tool globais-page"><header class="tool-head"><h1>Ajustes globais e do preset</h1>' +
        '<p>O que cada opção das abas do app faz e como deixar na sua pedaleira. O que está em Glob e EQ vale para todos os presets: ajuste uma vez.</p></header>' +
        '<nav class="gl-nav" aria-label="Seções">' + GLOBAIS.map(function (g) { return '<a href="#gl-' + g.id + '">' + esc(g.t) + '</a>'; }).join('') + '</nav>' +
        GLOBAIS.map(function (g) {
          return '<section class="gl" id="gl-' + g.id + '" aria-labelledby="glt-' + g.id + '"><h2 id="glt-' + g.id + '" class="tool-h2">' + esc(g.t) + '</h2><div class="gl-grid">' +
            g.itens.map(function (it) {
              return '<div class="gl-item"><h3>' + esc(it[0]) + ' <small>' + esc(it[1]) + '</small></h3><p>' + esc(it[2]) + '</p><p class="rec"><b>Na sua:</b> ' + esc(it[3]) + '</p></div>';
            }).join('') + '</div></section>';
        }).join('') +
        '<div class="callout note"><p>Depois de atualizar o firmware, confira esta página de novo: as atualizações podem voltar o GLOB ao padrão. Também existem ajustes que ficam só na pedaleira (Input Gain, Global BPM, afinador); estão no <a href="#/10-configuracoes-globais">capítulo 10</a>.</p></div>' +
        '</article>';
      view.innerHTML = html;
      view.querySelectorAll('.gl-nav a').forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); var t = document.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: api.reduceMotion ? 'auto' : 'smooth' }); });
      });
      return { title: 'Ajustes globais' };
    }

    /* ---------------- início ---------------- */
    function homeHTML() {
      if (!PRESETS.length) return '';
      var counts = { montar: 0, montado: 0, aprovado: 0 };
      PRESETS.forEach(function (p) { counts[statusOf(p.slot)]++; });
      var nextP = PRESETS.filter(function (p) { return statusOf(p.slot) === 'montar'; })[0];
      var bancos = {};
      PRESETS.forEach(function (p) { (bancos[p.banco] = bancos[p.banco] || []).push(p); });
      return '<section class="home-rig" aria-labelledby="hr-t"><div class="hr-head"><h2 id="hr-t" class="sec">Seus bancos</h2>' +
        '<p>' + counts.montado + ' montados, ' + counts.aprovado + ' aprovados e ' + counts.montar + ' a montar, de ' + PRESETS.length + ' presets.</p></div>' +
        (nextP ? '<a class="next-up" href="#/presets/' + pad3(nextP.slot) + '" style="--c:' + (LEDCOR[nextP.led] || 'var(--ink-3)') + '"><small>Próximo a montar</small>' +
          '<span class="lcd" translate="no"><span class="led"></span>[' + pad3(nextP.slot) + '] ' + esc(nextP.nome) + '</span><span>' + esc(nextP.resumo) + '</span></a>' : '') +
        '<ul class="home-banks">' + Object.keys(bancos).map(function (b) {
          var info = DATA.bancos[b] || {};
          return '<li style="--bc:' + catColor(info.categoria) + '"><a href="#/presets"><span class="bnum">Banco ' + b + '</span><strong>' + esc(info.titulo || '') + '</strong>' +
            '<span class="hb-list" translate="no">' + bancos[b].map(function (p) { return pad3(p.slot) + ' ' + esc(p.nome); }).join('<br>') + '</span></a></li>';
        }).join('') + '</ul></section>';
    }

    /* ---------------- busca ---------------- */
    var searchItems = PRESETS.map(function (p) {
      return {
        d: { id: 'presets/' + pad3(p.slot), title: 'Presets' }, title: pad3(p.slot) + ' ' + p.nome, anchor: '',
        text: p.resumo + ' ' + (p.tags || []).join(' ') + ' ' + ORDEM.map(function (m) { return p.modulos[m].on ? p.modulos[m].modelo : ''; }).join(' ')
      };
    });
    if (DB) ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB', 'EQ', 'MOD', 'REV', 'DLY'].forEach(function (mod) {
      DB.modulos[mod].modelos.forEach(function (m) {
        searchItems.push({ d: { id: 'base/' + mod, title: 'Base de dados V076' }, title: mod + ' ' + m.tela, anchor: '', text: (m.referencia || m.base || '') + ' · ' + m.params.join(', ') });
      });
    });

    return {
      views: { presets: viewPresets, base: viewBase, globais: viewGlobais },
      searchItems: searchItems,
      homeHTML: homeHTML
    };
  };
})();
