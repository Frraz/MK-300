/* Guia MK-300: renderização do conteúdo (.md) e componentes visuais.
   O conteúdo vem de assets/docs-data.js (gerado por gerar-html.ps1). */
(function () {
  'use strict';

  var DOCS = (window.MK_DOCS || []).map(function (d, i) { d.i = i; return d; });
  var byId = {};
  DOCS.forEach(function (d) { byId[d.id] = d; });
  if (!DOCS.length || !window.marked) {
    document.getElementById('view').innerHTML =
      '<p>Não encontrei o conteúdo do guia. Rode <code>gerar-html.ps1</code> na pasta MK-300 e recarregue esta página.</p>';
    return;
  }

  var view = document.getElementById('view');
  var nav = document.getElementById('sidebar');
  var tocEl = document.getElementById('toc');
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CUR = 'README';

  /* ---------------- utilidades ---------------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function slug(s) {
    return String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
  }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function splitTitle(t) {
    var m = String(t).match(/^(\d+[a-z]?)\s*·\s*(.+)$/);
    return m ? { num: m[1], title: m[2] } : { num: '', title: t };
  }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function plain(md) {
    return md.replace(/```[\s\S]*?```/g, ' ').replace(/`([^`]*)`/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[#>*|_]/g, ' ').replace(/-{3,}/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function href(id, anchor) { return '#/' + id + (anchor ? '/' + anchor : ''); }

  // telas da pedaleira (Presets, Base de dados, Ajustes globais): assets/pedaleira.js
  var EXT = window.MK_PEDALEIRA ? window.MK_PEDALEIRA({ esc: esc, norm: norm, reduceMotion: reduceMotion }) :
    { views: {}, searchItems: [], homeHTML: function () { return ''; } };
  var TOOLS = [
    ['presets', 'Meus presets', 'P'],
    ['base', 'Base de dados V076', 'B'],
    ['globais', 'Ajustes globais', 'G']
  ];

  // descrição curta de cada página, tirada das tabelas do README
  var DESC = {};
  (function () {
    var md = byId.README ? byId.README.md : '';
    var re = /\[[^\]]+\]\((?:docs|templates)\/([^)#]+)\.md\)\s*(?:\|\s*([^|\n]+)\||:\s*([^\n]+))/g, m;
    while ((m = re.exec(md))) { DESC[m[1]] = (m[2] || m[3] || '').trim().replace(/\*\*/g, ''); }
  })();

  /* ---------------- markdown ---------------- */
  function rewriteLink(h) {
    if (/^(https?:|mailto:)/.test(h)) return { href: h, ext: true };
    if (/^#\//.test(h)) return { href: h }; // link direto para uma tela do site (#/presets, #/base…)
    var parts = h.split('#'), path = parts[0], hash = parts[1] || '';
    if (!path) return { href: href(CUR, hash) };
    var base = path.split('/').pop().replace(/\.md$/, '');
    if (byId[base]) return { href: href(base, hash) };
    return { href: '../' + path.replace(/^(\.\.\/)+/, ''), ext: true };
  }

  marked.use({
    gfm: true,
    renderer: {
      heading: function (text, level, raw) {
        if (level === 1) return '';
        var id = slug(raw);
        return '<h' + level + ' id="' + id + '">' + text +
          '<a class="anchor" href="' + href(CUR, id) + '" aria-label="Link direto para esta seção">#</a></h' + level + '>';
      },
      link: function (h, title, text) {
        var l = rewriteLink(h);
        return '<a href="' + esc(l.href) + '"' + (l.ext ? ' target="_blank" rel="noopener"' : '') + '>' + text + '</a>';
      },
      table: function (header, body) {
        return '<div class="table-wrap"><table><thead>' + header + '</thead><tbody>' + body + '</tbody></table></div>';
      },
      blockquote: function (quote) {
        var t = quote.replace(/<[^>]+>/g, '');
        var kind = /⚠|Atenção|Cuidado|Importante|Antes de|não confirmad/i.test(t) ? 'warn' : (/\bDica\b|📖/.test(t) ? 'tip' : 'note');
        return '<div class="callout ' + kind + '">' + quote + '</div>';
      },
      code: function (code) {
        var c = code.trim();
        if (c.indexOf('\n') === -1 && c.indexOf('→') !== -1 && c.indexOf('|') === -1) {
          var nodes = c.split('→').map(function (s) { return s.trim().replace(/^\[|\]$/g, ''); }).filter(Boolean);
          return '<div class="flow" role="img" aria-label="Fluxo: ' + esc(nodes.join(', ')) + '">' + nodes.map(function (n, i) {
            var io = /^(IN|INPUT|saídas|Guitarra)/i.test(n);
            return (i ? '<span class="wire" aria-hidden="true"></span>' : '') + '<span class="node' + (io ? ' io' : '') + '">' + esc(n) + '</span>';
          }).join('') + '</div>';
        }
        return false; // usa o padrão
      }
    }
  });

  var KEY_RE = /(^|[^\w/])(CTRL\/VOL|CtrlA|CtrlB|FS[1-4]|HOME|SAVE|GLOB|DRUM|LOOPER|PARA|MASTER|KNOB ?[1-3]|Dial ?[1-3])(?![\w])/g;
  var FS_CLASS = { FS1: 'fs fs1', FS2: 'fs fs2', CtrlA: 'fs fs3', CtrlB: 'fs fs4', FS4: 'fs fs4', FS3: 'fs fs3' };
  function keycaps(scope) {
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !/[A-Z]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        return n.parentElement.closest('pre,code,a,h1,h2,h3,h4,th,.key,svg,.mb,.timeline,.flow') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var s = n.nodeValue;
      KEY_RE.lastIndex = 0;
      if (!KEY_RE.test(s)) return;
      KEY_RE.lastIndex = 0;
      var span = document.createElement('span');
      span.innerHTML = esc(s).replace(KEY_RE, function (m, pre, k) {
        return pre + '<span class="key ' + (FS_CLASS[k] || '') + '" translate="no">' + k + '</span>';
      });
      n.parentNode.replaceChild(span, n);
      span.replaceWith.apply(span, Array.prototype.slice.call(span.childNodes));
    });
  }

  function renderMarkdown(md) {
    var box = document.createElement('div');
    box.className = 'prose';
    box.innerHTML = marked.parse(md);
    keycaps(box);
    box.querySelectorAll('p').forEach(function (p) {
      if (/^Fontes?:/.test(p.textContent.trim())) p.classList.add('sources');
    });
    return box;
  }

  /* ---------------- navegação lateral ---------------- */
  function buildNav() {
    var html = '<div class="nav-group" data-group="Pedaleira"><h2>Minha pedaleira</h2>' + TOOLS.filter(function (t) { return EXT.views[t[0]]; }).map(function (t) {
      return '<a class="nav-link" data-id="' + t[0] + '" href="#/' + t[0] + '"><span class="num" aria-hidden="true">' + t[2] + '</span>' + esc(t[1]) + '</a>';
    }).join('') + '</div>', group = null;
    DOCS.forEach(function (d) {
      if (d.id === 'README') {
        html += '<div class="nav-group" data-group="Começo"><h2>Começo</h2>' +
          '<a class="nav-link" data-id="README" href="#/README"><span class="num" aria-hidden="true"></span>Início</a>';
        group = 'Começo';
        return;
      }
      if (d.group !== group) {
        if (group) html += '</div>';
        group = d.group;
        html += '<div class="nav-group" data-group="' + esc(group) + '"><h2>' + esc(group) + '</h2>';
      }
      var t = splitTitle(d.title);
      html += '<a class="nav-link" data-id="' + d.id + '" href="' + href(d.id) + '"><span class="num">' + esc(t.num) + '</span>' + esc(t.title) + '</a>';
    });
    nav.innerHTML = html + '</div>';
  }

  /* ---------------- página ---------------- */
  function pageHead(d) {
    var t = splitTitle(d.title);
    var words = plain(d.md).split(' ').length;
    var min = Math.max(1, Math.round(words / 210));
    return '<header class="page-head" data-group="' + esc(d.group) + '">' +
      (t.num ? '<p class="page-num"><span class="dot" aria-hidden="true"></span>Capítulo ' + esc(t.num) + '</p>' : '') +
      '<h1>' + esc(t.title) + '</h1>' +
      '<p class="page-meta">Leitura de ' + min + ' min</p></header>';
  }

  function pager(d) {
    var prev = DOCS[d.i - 1], next = DOCS[d.i + 1];
    function card(x, cls, label) {
      if (!x) return '';
      var t = x.id === 'README' ? { title: 'Início' } : splitTitle(x.title);
      return '<a class="' + cls + '" href="' + href(x.id) + '"><small>' + label + '</small><strong>' + esc(t.title) + '</strong></a>';
    }
    return '<nav class="pager" aria-label="Páginas vizinhas">' + card(prev, 'prev', 'Anterior') + card(next, 'next', 'Próximo') + '</nav>';
  }

  function buildToc(container, d) {
    var hs = container.querySelectorAll('.prose h2, .prose h3');
    if (hs.length < 2) { tocEl.innerHTML = ''; return; }
    var html = '<p class="toc-title">Nesta página</p><ol>';
    hs.forEach(function (h) {
      var label = h.childNodes[0] ? h.textContent.replace(/#$/, '') : '';
      html += '<li class="lvl' + h.tagName.slice(1) + '"><a href="' + href(d.id, h.id) + '" data-target="' + h.id + '">' + esc(label) + '</a></li>';
    });
    tocEl.innerHTML = html + '</ol>';
    tocEl.setAttribute('data-group', d.group);
    if (spy) spy.disconnect();
    spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        tocEl.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.dataset.target === e.target.id); });
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    hs.forEach(function (h) { spy.observe(h); });
  }
  var spy = null;

  function findHeading(container, q) {
    var nq = norm(q);
    var hs = container.querySelectorAll('h2, h3');
    for (var i = 0; i < hs.length; i++) if (norm(hs[i].textContent).indexOf(nq) === 0) return hs[i];
    return null;
  }

  function showTool(id, arg) {
    CUR = id;
    view.innerHTML = '';
    tocEl.innerHTML = '';
    if (spy) spy.disconnect();
    root.style.setProperty('--g', '');
    document.body.setAttribute('data-group', 'Pedaleira');
    var r = EXT.views[id](view, arg ? decodeURIComponent(arg) : '') || {};
    document.title = (r.title || 'Pedaleira') + ' | Guia MK-300';
    markNav(id);
    window.scrollTo(0, 0);
    onScroll();
  }
  function markNav(id) {
    nav.querySelectorAll('.nav-link').forEach(function (a) {
      if (a.dataset.id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.tabs a').forEach(function (a) {
      var on = a.dataset.tab === id || (a.dataset.tab === 'guia' && byId[id] && id !== 'README');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function show(id, anchor) {
    if (EXT.views[id]) return showTool(id, anchor);
    var d = byId[id] || byId.README;
    CUR = d.id;
    view.innerHTML = '';
    root.style.setProperty('--g', '');
    if (d.id === 'README') {
      renderHome(d);
      tocEl.innerHTML = '';
    } else {
      var wrap = document.createElement('article');
      wrap.setAttribute('data-group', d.group);
      wrap.innerHTML = pageHead(d);
      var prose = renderMarkdown(d.md);
      wrap.appendChild(prose);
      if (ENHANCE[d.id]) ENHANCE[d.id](prose, d);
      wrap.insertAdjacentHTML('beforeend', pager(d));
      view.appendChild(wrap);
      buildToc(wrap, d);
    }
    document.body.setAttribute('data-group', d.group);
    document.title = (d.id === 'README' ? 'Guia MK-300' : splitTitle(d.title).title + ' | Guia MK-300');
    markNav(d.id);
    var target = null;
    if (anchor) {
      var a = decodeURIComponent(anchor);
      target = a.charAt(0) === '@' ? findHeading(view, a.slice(1)) : document.getElementById(a);
    }
    if (target) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
    onScroll();
  }

  /* ================= HOME: painel interativo ================= */
  var LED = { blue: 'var(--led-blue)', green: 'var(--led-green)', orange: 'var(--led-orange)', purple: 'var(--led-purple)', red: 'var(--led-red)', cyan: 'var(--led-cyan)' };
  var MODS = {
    WAH: ['Wah', 'Wah de pedal (X-Wah, Cry-Wah, Funk, Slide), auto-wah e touch wah (Sense-Wah).', LED.orange],
    FX: ['Efeitos multiuso', 'Compressores, boosts, pitch shifter (para baixar o tom), octave, harmonizador e o Whammy.', LED.purple],
    GATE: ['Noise gate', 'Corta o chiado quando você não está tocando. Também tem compressores.', LED.cyan],
    DS: ['Drive', '40 overdrives, distorções e fuzzes, mais 12 modelos white-box MW (TS808, Klon, RAT…).', LED.red],
    AMP: ['Amplificador', '120 amps por rede neural (ANN): 100 de guitarra e 20 de baixo. Aceita capturas NAM A2.', LED.blue],
    CAB: ['Gabinete (IR)', '100 caixas com microfone, e IRs suas em WAV mono, 44,1 kHz e 24 bits.', LED.cyan],
    EQ: ['Equalizador', 'EQ do preset: 6 bandas para guitarra, 7 para baixo ou 10 bandas.', LED.green],
    MOD: ['Modulação', '20 modelos: chorus, flanger, phaser, tremolo, vibrato e univibe, mono e estéreo.', LED.purple],
    DLY: ['Delay', '27 delays: tape, analógico, ducking, ping-pong, reverse… Tem sync com o BPM.', LED.green],
    REV: ['Reverb', '9 tipos: room, hall, plate, spring, shimmer, bloom, cloud, lofi e swell.', LED.cyan]
  };
  var CTL = {
    para: { t: 'PARA', d: 'O encoder principal. Gire para navegar e escolher; aperte para confirmar ou virar a página de parâmetros.', rows: [['Na tela principal', 'Gire para escolher um preset e aperte para carregar'], ['Segurar ao salvar', 'Modo SWAP (troca presets de lugar)']], link: href('03-operacao-basica', '@Editar') },
    home: { t: 'HOME', d: 'Volta para a tela principal. O 2º clique abre a tela STOMP, onde você liga e reordena os módulos.', rows: [['Segurar', 'Abre o afinador']], link: href('08-afinador-transpose') },
    save: { t: 'SAVE', d: 'Salva o preset. Se a luz estiver piscando, há alterações ainda não salvas.', rows: [['Clique', 'Abre a tela de salvar (nome, posição e cor do LED)'], ['Segurar', 'Salva direto, sem sair da tela']], link: href('03-operacao-basica', '@Salvar') },
    drum: { t: 'DRUM', d: 'Bateria eletrônica com 128 ritmos e metrônomo.', rows: [['Clique', 'Toca ou para'], ['Segurar', 'Abre a tela da bateria']], link: href('09-looper-bateria', '@Bateria') },
    glob: { t: 'GLOB', d: 'Configurações que valem para todos os presets: calibração dos pedais, saídas, USB, Global EQ e BPM global.', rows: [['2º clique', 'Salva as globais (e o preset em que a pedaleira vai ligar)'], ['Segurar', 'Liga ou desliga o Bluetooth']], link: href('10-configuracoes-globais') },
    screen: { t: 'Tela', d: 'LCD colorido de 3,5". Mostra número e nome do preset, CPU, funções do CtrlA/CtrlB e dos pedais, BPM e bateria.', rows: [['CPU', 'Acima de 85–90 %, pode dar ruído ou corte']], link: href('03-operacao-basica', '@As telas') },
    dials: { t: 'Dials 1, 2 e 3', d: 'Os três botões sob a tela seguem o que está na tela.', rows: [['Na tela principal', 'Volume do preset, BPM e PAN'], ['No afinador', 'Dial 1: volume durante a afinação; Dial 3: referência do Lá']], link: href('03-operacao-basica', '@As telas') },
    master: { t: 'MASTER', d: 'Volume geral da guitarra, bateria e looper.', rows: [['Atenção', 'Não muda a música do Bluetooth/USB: use GLOB → BT&USB VOL']], link: href('01-visao-geral-specs', '@Fluxo') },
    knob1: { t: 'KNOB 1', d: 'Knob programável por preset (tela CTRL). Padrão de fábrica: Level do AMP.', rows: [['Sugestão', 'Gain do amp para ajustar na passagem de som']], link: href('14-organizacao-de-presets', '@Princípio 2') },
    knob2: { t: 'KNOB 2', d: 'Knob programável por preset. Padrão de fábrica: Gain do AMP.', rows: [['Sugestão', 'Mix do reverb']], link: href('14-organizacao-de-presets', '@Princípio 2') },
    knob3: { t: 'KNOB 3', d: 'Knob programável por preset. Padrão de fábrica: Middle do AMP.', rows: [['Sugestão', 'Mix do delay']], link: href('14-organizacao-de-presets', '@Princípio 2') },
    looper: { t: 'LOOPER', d: 'Looper estéreo de 150 s, que fica salvo ao desligar. Grava seco (HEAD) ou com efeitos (TAIL).', rows: [['Segurar', 'Começa a gravar; segure de novo para parar']], link: href('09-looper-bateria') },
    ctrl: { t: 'CTRL / VOL', d: 'Tela CTRL: o que os pedais, os knobs e os footswitches fazem neste preset.', rows: [['Segurar', 'Liga ou desliga o módulo VOL']], link: href('04-pedais-expressao', '@Como funciona') },
    fs1: { t: 'FS1', d: 'Footswitch 1. Padrão: preset anterior.', rows: [['Segurar', 'Volta 4 presets'], ['Com FS2', 'Tela STOMP; segurando os dois, afinador'], ['Preset List', 'Slot A do banco']], link: href('00-resumo-rapido'), ring: LED.blue },
    fs2: { t: 'FS2', d: 'Footswitch 2. Padrão: próximo preset.', rows: [['Segurar', 'Avança 4 presets'], ['Com CtrlA', 'Abre o Preset List (modo bancos)'], ['Preset List', 'Slot B do banco']], link: href('00-resumo-rapido'), ring: LED.green },
    ctrla: { t: 'CtrlA', d: 'Footswitch 3. Padrão: volume do preset −5.', rows: [['Segurar', 'Alterna o Pedal 1 entre A e B'], ['Com CtrlB', 'Looper; segurando os dois, bateria'], ['Preset List', 'Slot C do banco']], link: href('00-resumo-rapido'), ring: LED.red },
    ctrlb: { t: 'CtrlB', d: 'Footswitch 4. Padrão: volume do preset +5. Nos efeitos com tempo, faz TAP.', rows: [['Segurar', 'Salva o preset com o pé'], ['Preset List', 'Slot D do banco']], link: href('00-resumo-rapido'), ring: LED.purple },
    pedal: { t: 'Pedal 1', d: 'Pedal de expressão embutido. Cada preset guarda duas funções: A (azul) e B (vermelho), por exemplo volume e wah.', rows: [['Pisar forte na ponta', 'Troca entre A e B (segure ~0,3 s)'], ['Antes de usar', 'Calibre em GLOB → Pedal 1']], link: href('04-pedais-expressao', '@Calibração') }
  };
  Object.keys(MODS).forEach(function (k) {
    CTL[k.toLowerCase()] = { t: k + ': ' + MODS[k][0], d: MODS[k][1], rows: [['Clique', 'Abre o módulo; 2º clique liga ou desliga'], ['Segurar', 'Liga ou desliga direto']], link: href('06-efeitos-e-parametros', '@' + k), m: MODS[k][2] };
  });

  function arcs(cx, cy, r) {
    function p(a) { var rad = a * Math.PI / 180; return (cx + r * Math.cos(rad)).toFixed(2) + ' ' + (cy + r * Math.sin(rad)).toFixed(2); }
    function arc(a0, a1) { return 'M' + p(a0) + ' A' + r + ' ' + r + ' 0 0 1 ' + p(a1); }
    return [arc(215, 325), arc(335, 445), arc(95, 205)];
  }
  function ctl(id, label, inner) {
    var c = CTL[id];
    return '<g class="ctl" data-id="' + id + '" tabindex="0" role="button" aria-label="' + esc(label) + '"' +
      (c && c.m ? ' style="--m:' + c.m + '"' : '') + '>' + inner + '</g>';
  }
  function knob(id, label, x, y, r, silk) {
    return ctl(id, label, '<circle class="body" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
      '<circle class="knurl" cx="' + x + '" cy="' + y + '" r="' + (r - 6) + '"/>' +
      '<line class="pointer" x1="' + x + '" y1="' + (y - 3) + '" x2="' + x + '" y2="' + (y - r + 7) + '"/>') +
      (silk ? '<text class="silk" x="' + x + '" y="' + (y - r - 9) + '" text-anchor="middle">' + silk + '</text>' : '');
  }
  function btn(id, label, x, y, w, h, text) {
    return ctl(id, label, '<rect class="body" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/>' +
      '<text class="lbl" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4) + '">' + text + '</text>');
  }
  function footswitch(id, label, x, y, silk) {
    var a = arcs(x, y, 33), c = CTL[id];
    return '<text class="silk big" x="' + x + '" y="' + (y - 50) + '" text-anchor="middle">' + silk + '</text>' +
      ctl(id, label, '<g class="ring" style="--ring:' + c.ring + '"><path class="t" d="' + a[0] + '"/><path class="t" d="' + a[1] + '"/><path class="t" d="' + a[2] + '"/></g>' +
        '<circle class="body" cx="' + x + '" cy="' + y + '" r="23"/><circle class="knurl" cx="' + x + '" cy="' + y + '" r="14"/>');
  }

  function panelSVG() {
    var s = '<svg class="panel-svg" viewBox="0 0 1000 540" role="group" aria-label="Painel da MK-300. Escolha um controle para ver a função.">';
    s += '<rect class="chassis" x="10" y="10" width="980" height="520" rx="26"/>';
    s += '<text class="silk big" x="42" y="46" style="font-size:22px;fill:var(--ink)">MK-300</text>';
    s += '<text class="silk" x="42" y="62">AMP MODELER / EFFECTS PROCESSOR</text>';
    s += knob('para', 'PARA, encoder principal', 104, 128, 36, '');
    s += '<text class="silk" x="104" y="183" text-anchor="middle">PARA</text>';
    s += btn('home', 'Botão HOME', 52, 200, 58, 30, 'HOME') + btn('save', 'Botão SAVE', 120, 200, 58, 30, 'SAVE');
    s += btn('drum', 'Botão DRUM', 52, 240, 58, 30, 'DRUM') + btn('glob', 'Botão GLOB', 120, 240, 58, 30, 'GLOB');
    s += ctl('screen', 'Tela LCD',
      '<rect class="screen" x="208" y="64" width="268" height="196" rx="12"/>' +
      '<text class="lcd-n" x="226" y="122">001</text>' +
      '<text class="lcd-s" x="330" y="92">CPU 21</text><text class="lcd-s" x="330" y="108">BPM 72</text>' +
      '<text class="lcd-s" x="400" y="92">P1:VOL</text><text class="lcd-s" x="400" y="108">P2:NONE</text>' +
      '<text class="lcd-t" x="226" y="178">IG CLEAN</text>' +
      '<text class="lcd-s" x="226" y="214">A: VOL−5</text><text class="lcd-s" x="226" y="232">B: VOL+5</text>' +
      '<text class="lcd-s" x="330" y="214">PRESET VOL 60</text><text class="lcd-s" x="330" y="232">PAN 0</text>');
    s += ctl('dials', 'Dials 1, 2 e 3 sob a tela',
      [258, 342, 426].map(function (x) { return '<circle class="body" cx="' + x + '" cy="300" r="17"/><circle class="knurl" cx="' + x + '" cy="300" r="11"/>'; }).join(''));
    s += knob('master', 'Knob MASTER', 532, 98, 22, 'MASTER') + knob('knob1', 'KNOB 1', 604, 98, 22, 'KNOB1') +
      knob('knob2', 'KNOB 2', 676, 98, 22, 'KNOB2') + knob('knob3', 'KNOB 3', 748, 98, 22, 'KNOB3');
    var row1 = ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB'], row2 = ['EQ', 'MOD', 'DLY', 'REV'];
    row1.forEach(function (m, i) { s += btn(m.toLowerCase(), 'Módulo ' + m, 506 + i * 47, 150, 42, 30, m); });
    row2.forEach(function (m, i) { s += btn(m.toLowerCase(), 'Módulo ' + m, 506 + i * 47, 190, 42, 30, m); });
    s += btn('looper', 'Botão LOOPER', 694, 190, 42, 30, 'LOOP') + btn('ctrl', 'Botão CTRL/VOL', 741, 190, 42, 30, 'CTRL');
    // pedal de expressão
    s += ctl('pedal', 'Pedal de expressão 1',
      '<path class="body" d="M836 44 H946 Q966 44 966 64 V486 Q966 506 946 506 H872 Q828 506 822 466 Q806 300 820 116 Q826 44 836 44Z"/>' +
      (function () { var l = ''; for (var y = 82; y <= 470; y += 22) l += '<line class="tread-lines" x1="' + (y > 140 ? 842 : 848) + '" y1="' + y + '" x2="948" y2="' + y + '"/>'; return l; })());
    s += '<text class="silk" x="893" y="34" text-anchor="middle">PEDAL 1</text>';
    // footswitches
    s += footswitch('fs1', 'Footswitch FS1', 140, 448, 'FS1 ◀') + footswitch('fs2', 'Footswitch FS2', 330, 448, 'FS2 ▶') +
      footswitch('ctrla', 'Footswitch CtrlA', 520, 448, 'CtrlA VOL−') + footswitch('ctrlb', 'Footswitch CtrlB', 710, 448, 'CtrlB VOL+');
    s += '<text class="silk" x="235" y="444" text-anchor="middle">EXIT / STOMP</text><text class="silk" x="235" y="460" text-anchor="middle">HOLD TUNER</text>';
    s += '<text class="silk" x="425" y="452" text-anchor="middle">PRESET LIST</text>';
    s += '<text class="silk" x="615" y="444" text-anchor="middle">LOOPER</text><text class="silk" x="615" y="460" text-anchor="middle">HOLD DRUM</text>';
    return s + '</svg>';
  }

  function readoutHTML(id) {
    var c = CTL[id];
    if (!c) {
      return '<span class="r-label">Painel</span><h2>Escolha um controle</h2>' +
        '<p>Passe o mouse, toque ou navegue com Tab pelo desenho do painel para ver a função de cada botão, knob, footswitch e do pedal.</p>' +
        '<a href="' + href('00-resumo-rapido') + '">Abrir a cola de palco</a>';
    }
    return '<span class="r-label">Função</span><h2>' + esc(c.t) + '</h2><p>' + esc(c.d) + '</p>' +
      (c.rows ? '<dl>' + c.rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' : '') +
      '<a href="' + c.link + '">Ler mais sobre ' + esc(c.t.split(':')[0]) + '</a>';
  }

  function renderHome(d) {
    var md = d.md;
    var cut = md.search(/^## Estrutura da pasta/m);
    var extra = cut > -1 ? md.slice(cut) : '';
    var groups = [], cur = null;
    DOCS.forEach(function (x) {
      if (x.id === 'README') return;
      if (!cur || cur.name !== x.group) { cur = { name: x.group, docs: [] }; groups.push(cur); }
      cur.docs.push(x);
    });
    var html = '<div class="home">' +
      '<section class="hero" aria-labelledby="hero-t">' +
      '<div class="hero-copy"><h1 id="hero-t">Tudo o que a sua MK-300 faz, explicado no próprio painel</h1>' +
      '<p>Toque em qualquer botão, knob ou footswitch do desenho para ver a função. O guia vale para o firmware V076, de 23 de novembro de 2026.</p></div>' +
      '<div class="rig">' + panelSVG() + '<div class="readout" id="readout" aria-live="polite">' + readoutHTML(null) + '</div></div>' +
      '<ul class="status-strip" aria-label="A pedaleira em números">' +
      '<li><b>160</b><span>presets em 40 bancos</span></li><li><b>11</b><span>módulos de efeito</span></li>' +
      '<li><b>120</b><span>amplificadores</span></li><li><b>100</b><span>gabinetes (IR)</span></li><li><b>150 s</b><span>de looper</span></li></ul>' +
      '</section>' +
      EXT.homeHTML() +
      '<h2 class="sec">Comece por aqui</h2><ol class="start">' +
      '<li><a href="' + href('04-pedais-expressao', '@Calibração') + '">Calibre o pedal</a><p>Sem calibração o Pedal 1 não funciona direito. Leva 1 minuto, em GLOB → Pedal 1.</p></li>' +
      '<li><a href="#/globais">Acerte os ajustes globais</a><p>Tail em Auto, toe switch em Resume, EQ global desligado no começo. Uma vez só, vale para todos os presets.</p></li>' +
      '<li><a href="#/presets">Monte os seus presets</a><p>Cada preset mostra os blocos e os knobs como no app, com um passo a passo para digitar na pedaleira.</p></li></ol>' +
      '<h2 class="sec">Todo o guia</h2><div class="index">' +
      groups.map(function (g) {
        return '<section class="index-group" data-group="' + esc(g.name) + '"><h3>' + esc(g.name) + '</h3><ul>' +
          g.docs.map(function (x) {
            var t = splitTitle(x.title);
            return '<li><a href="' + href(x.id) + '"><span class="n">' + esc(t.num) + '</span><span class="t">' + esc(t.title) + '</span>' +
              (DESC[x.id] ? '<span class="d">' + esc(DESC[x.id]) + '</span>' : '') + '</a></li>';
          }).join('') + '</ul></section>';
      }).join('') + '</div></div>';
    view.innerHTML = html;
    if (extra) {
      var p = renderMarkdown(extra);
      p.classList.add('home-extra');
      view.querySelector('.home').appendChild(p);
    }
    wirePanel();
  }

  function wirePanel() {
    var svg = view.querySelector('.panel-svg'), out = document.getElementById('readout');
    if (!svg) return;
    var sel = null;
    function pick(g, sticky) {
      if (!g) return;
      if (sticky) { if (sel) sel.classList.remove('sel'); sel = g; g.classList.add('sel'); }
      out.innerHTML = readoutHTML(g.dataset.id);
    }
    svg.addEventListener('mouseover', function (e) { pick(e.target.closest('.ctl'), false); });
    svg.addEventListener('mouseleave', function () { if (sel) out.innerHTML = readoutHTML(sel.dataset.id); });
    svg.addEventListener('click', function (e) { pick(e.target.closest('.ctl'), true); });
    svg.addEventListener('focusin', function (e) { pick(e.target.closest('.ctl'), true); });
    svg.addEventListener('keydown', function (e) {
      var g = e.target.closest('.ctl');
      if (!g) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g, true); var a = out.querySelector('a'); if (a && e.key === 'Enter') a.focus(); }
    });
    // único momento animado: os anéis acendem em sequência ao abrir a página
    var rings = svg.querySelectorAll('.ring');
    rings.forEach(function (r, i) {
      if (reduceMotion) r.classList.add('on');
      else setTimeout(function () { r.classList.add('on'); }, 250 + i * 220);
    });
  }

  /* ================= componentes por página ================= */
  var ENHANCE = {};

  // 05: cadeia de sinal
  ENHANCE['05-cadeia-de-sinal-blocos'] = function (prose) {
    var flow = prose.querySelector('.flow');
    if (!flow) return;
    var row1 = ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB'], row2 = ['EQ', 'MOD', 'DLY', 'REV', 'VOL', 'LOOP', 'DRUM'];
    var sub = { WAH: 'wah, auto-wah', FX: 'pitch, comp, boost', GATE: 'noise gate', DS: 'drive, fuzz', AMP: '120 amps', CAB: '100 gabinetes',
      EQ: 'equalizador', MOD: 'chorus, phaser…', DLY: '27 delays', REV: '9 reverbs', VOL: 'pedal de volume', LOOP: 'head ou tail', DRUM: '128 ritmos' };
    var col = { WAH: LED.orange, FX: LED.purple, GATE: LED.cyan, DS: LED.red, AMP: LED.blue, CAB: LED.cyan, EQ: LED.green, MOD: LED.purple,
      DLY: LED.green, REV: LED.cyan, VOL: LED.orange, LOOP: LED.green, DRUM: LED.orange };
    function link(m) {
      if (m === 'LOOP') return href('09-looper-bateria', '@Looper');
      if (m === 'DRUM') return href('09-looper-bateria', '@Bateria');
      return href('06-efeitos-e-parametros', '@' + m);
    }
    function blk(m, x, y) {
      return '<a href="' + link(m) + '" class="blk" style="--m:' + col[m] + '" aria-label="' + m + ': ' + sub[m] + '">' +
        '<rect x="' + x + '" y="' + y + '" width="112" height="66" rx="10"/><circle class="led" cx="' + (x + 14) + '" cy="' + (y + 14) + '" r="4"/>' +
        '<text x="' + (x + 56) + '" y="' + (y + 34) + '">' + m + '</text><text class="sub" x="' + (x + 56) + '" y="' + (y + 52) + '" text-anchor="middle">' + sub[m] + '</text></a>';
    }
    var s = '<svg class="chain" viewBox="0 0 1000 270" role="group" aria-label="Cadeia de sinal padrão da MK-300">';
    s += '<path class="cable" d="M80 73 H950 V150 H24 V209 H960"/>';
    s += '<g class="io"><rect x="14" y="48" width="66" height="50" rx="8"/><text x="47" y="78">INPUT</text></g>';
    row1.forEach(function (m, i) { s += blk(m, 108 + i * 138, 40); });
    row2.forEach(function (m, i) { s += blk(m, 30 + i * 132, 176); });
    s += '<g class="io"><text x="972" y="252" text-anchor="end">saídas</text></g></svg>';
    var fig = el('<figure class="figure">' + s + '<figcaption>Os 11 módulos (WAH a VOL) podem mudar de ordem por preset, na tela STOMP. LOOP e DRUM ficam no fim. Clique num bloco para ver os modelos e os parâmetros.</figcaption></figure>');
    flow.replaceWith(fig);
  };

  // 04: Pedal 1 com estados A/B
  ENHANCE['04-pedais-expressao'] = function (prose) {
    var h = findHeading(prose, 'Como funciona');
    if (!h) return;
    var svg = '<svg viewBox="0 0 220 300" role="img" aria-label="Pedal 1 visto de cima: calcanhar no estado A, ponta pressionada troca para o estado B">' +
      '<rect class="pedal-body" x="40" y="10" width="140" height="280" rx="22"/>' +
      '<rect class="zone-b" x="52" y="22" width="116" height="74" rx="14"/>' +
      '<text class="ab-txt" x="110" y="56">Ponta: pressione</text><text class="ab-sub" x="110" y="74">~0,3 s para trocar A ↔ B</text>' +
      '<rect class="zone-a" x="52" y="110" width="116" height="168" rx="14"/>' +
      '<text class="ab-txt" x="110" y="186">Curso do pedal</text><text class="ab-sub" x="110" y="204">calcanhar = mínimo</text><text class="ab-sub" x="110" y="220">ponta = máximo</text></svg>';
    var fig = el('<figure class="figure ab">' + svg +
      '<div><div class="modes">' +
      '<div class="mode"><b>Estado A</b><span>LED azul na tela. Na fábrica: volume (módulo VOL).</span></div>' +
      '<div class="mode"><b>Estado B</b><span>LED vermelho. Ideal para wah, whammy ou mix de reverb.</span></div>' +
      '<div class="mode def"><b>Resume</b><em>padrão</em><span>Ao ir para B, o wah liga; ao voltar, tudo volta como estava no preset.</span></div>' +
      '</div><figcaption>Cada preset guarda as duas funções na tela CTRL. O comportamento ao trocar de estado é global: GLOB → Pedal 1 Toe Switch.</figcaption></div></figure>');
    h.insertAdjacentElement('afterend', fig);
  };

  // 12: linha do tempo do firmware
  ENHANCE['12-firmware-historico'] = function (prose) {
    var h = findHeading(prose, 'Histórico de versões');
    if (!h) return;
    var wrapT = h.nextElementSibling;
    while (wrapT && !wrapT.classList.contains('table-wrap')) wrapT = wrapT.nextElementSibling;
    if (!wrapT) return;
    var TAGS = [[/NAM/, 'NAM'], [/Whammy/, 'Whammy'], [/Preset List/, 'Preset List'], [/LED/, 'LEDs'], [/Tail/, 'Tail Control'],
      [/Global BPM|TAP global/, 'BPM global'], [/[Rr]ecovery/, 'Recovery'], [/[Ss]napshot/, 'Snapshots'], [/AM4/, 'AM4'],
      [/[Pp]itch/, 'Pitch'], [/estéreo/i, 'Estéreo'], [/Input Gain/, 'Input Gain'], [/MIDI/, 'MIDI'], [/[Gg]ate/, 'Gate']];
    var items = [];
    wrapT.querySelectorAll('tbody tr').forEach(function (tr) {
      var td = tr.children;
      if (td.length < 3) return;
      var txt = td[2].textContent;
      var tags = TAGS.filter(function (t) { return t[0].test(txt); }).map(function (t) { return '<span class="tag">' + t[1] + '</span>'; });
      if (/[Zz]era|reset/i.test(txt)) tags.unshift('<span class="tag warn">Zera as globais</span>');
      items.push('<li class="tl-item"><div class="tl-ver">' + esc(td[0].textContent.replace(/^V0?/, 'V')) + '</div><span class="tl-dot" aria-hidden="true"></span>' +
        '<div class="tl-body"><div class="tl-date">' + td[1].innerHTML + '</div>' + (tags.length ? '<div class="tl-tags">' + tags.slice(0, 6).join('') + '</div>' : '') +
        '<div class="tl-text"><p>' + td[2].innerHTML + '</p></div></div></li>');
    });
    wrapT.replaceWith(el('<ol class="timeline" aria-label="Versões de firmware, da mais nova para a mais antiga">' + items.join('') + '</ol>'));
  };

  // 14: grade dos 40 bancos
  ENHANCE['14-organizacao-de-presets'] = function (prose) {
    var h = findHeading(prose, 'Mapa sugerido');
    if (!h) return;
    var t = h.nextElementSibling;
    while (t && !t.classList.contains('table-wrap')) t = t.nextElementSibling;
    if (!t) return;
    var palette = [LED.blue, LED.green, LED.orange, LED.purple, LED.cyan, LED.red, LED.blue, LED.green, LED.orange, LED.purple];
    var bankGroup = {}, legend = [];
    t.querySelectorAll('tbody tr').forEach(function (tr, gi) {
      var range = tr.children[0].textContent.replace(/\s/g, '').split(/[–-]/).map(Number);
      var label = tr.children[2].textContent.replace(/[^\p{L}\p{N}\s/().,–-]/gu, '').trim();
      var color = palette[gi % palette.length];
      legend.push('<li style="--bg-g:' + color + '"><span class="sw"></span>' + esc(label) + ' (bancos ' + esc(tr.children[0].textContent.trim()) + ')</li>');
      for (var b = range[0]; b <= (range[1] || range[0]); b++) bankGroup[b] = { color: color, label: label };
    });
    var cells = '';
    for (var b = 1; b <= 40; b++) {
      var g = bankGroup[b] || { color: 'var(--line)', label: '' };
      var first = (b - 1) * 4 + 1, last = first + 3;
      var pad = function (n) { return ('00' + n).slice(-3); };
      cells += '<div class="bank" style="--bg-g:' + g.color + '" title="Banco ' + b + ': ' + esc(g.label) + '">' +
        '<div class="bn">' + b + '</div><div class="bp">' + pad(first) + '–' + pad(last) + '</div>' +
        '<div class="slots" aria-hidden="true"><i class="sa"></i><i class="sb"></i><i class="sc"></i><i class="sd"></i></div></div>';
    }
    var fig = el('<figure class="figure"><div class="banks" role="img" aria-label="Os 40 bancos de 4 presets, coloridos pelo uso sugerido">' + cells + '</div>' +
      '<ul class="bank-legend">' + legend.join('') + '</ul>' +
      '<figcaption>Cada banco tem 4 slots, sempre na mesma ordem: <span class="key fs fs1">A</span> Clean, <span class="key fs fs2">B</span> Drive, ' +
      '<span class="key fs fs3">C</span> Solo, <span class="key fs fs4">D</span> Ambiente.</figcaption></figure>');
    t.insertAdjacentElement('beforebegin', fig);
  };

  // 07a: navegador de modelos
  var BRANDS = [
    ['Fender', /fender|\bfen|\bfd[_\d]|^fd/i], ['Marshall', /marshall|jcm|jvm|\bj(800|900|2000)|^plx|\bmar[^a-z]|^m(90s|2000)|^mar/i],
    ['Mesa/Boogie', /mesa|^mess|^mes_|recto|rectifier/i], ['Vox', /vox|^vxo|ac30|ac15|ukc30|vxac/i], ['Bogner', /bogner|^bog/i],
    ['Soldano', /soldano|^sold|^sol/i], ['Peavey/EVH', /peavey|^pey|evh|5150/i], ['Friedman', /friedman|fman|fiman|frman/i],
    ['Orange', /orange|^og[a-z_]|^or_|^or-|^org/i], ['Roland/BOSS', /roland|boss|katana|^j120|jc-?120/i], ['Ibanez/Maxon', /ibanez|maxon|tube screamer|^ts/i],
    ['ProCo RAT', /\brat\b|pro co/i], ['Laney', /laney|^lany|^lny/i], ['Engl', /\bengl|^eng/i], ['Diezel', /diezel|^die/i],
    ['Dumble', /dumble/i], ['Aguilar', /aguilar|^agdb|^agula/i], ['Ampeg', /ampeg|^ampg|^ag[0-9]|^ap[a-z]|^bassag/i], ['Darkglass', /darkglass|^dg/i], ['Gallien-Krueger', /gallien|^gk/i],
    ['Markbass', /markbass|^mark|^mb/i], ['M-VAVE', /m-vave|^m-vave/i], ['Randall', /randall|^ranll|^radal|^ranrb/i],
    ['Hiwatt', /hiwatt|^hiw/i], ['Hartke', /hartke|^hke|^hark/i], ['JHS', /\bjhs/i], ['Xotic', /xotic/i],
    ['Electro-Harmonix', /electro-harmonix|big muff/i], ['TC Electronic', /tc electronic/i], ['PRS', /\bprs\b/i],
    ['Blackstar', /blackstar/i], ['Electro-Voice', /electro-voice|^elctro|^ev_/i], ['Phil Jones', /phil jones/i],
    ['Wangs', /wangs|^ws/i], ['Ashdown', /ashdown/i], ['Eden', /\beden\b/i], ['Trace Elliot', /trace elliot/i],
    ['SWR', /\bswr\b/i], ['Tech21', /tech21/i], ['Celestion', /celestion/i]
  ];
  function brandOf(item) {
    for (var i = 0; i < BRANDS.length; i++) if (BRANDS[i][1].test(item.base) || BRANDS[i][1].test(item.name)) return BRANDS[i][0];
    return 'Outras';
  }
  function kindOf(set, cat, it) {
    if (set === 'AM4') {
      if ((cat === 'AMP' && it.n > 100) || (cat === 'CAB' && it.n > 80)) return 'Baixo';
      return 'Guitarra';
    }
    if (/^Bass|_BS$/.test(it.name) || (cat === 'DS' && /^B(OD|FZ|BT)-/.test(it.name))) return 'Baixo';
    if (/^AC-/.test(it.name)) return 'Violão';
    return 'Guitarra';
  }
  function parseModels(md) {
    var sets = { AM4: { DS: [], AMP: [], CAB: [] }, AM3: { DS: [], AMP: [], CAB: [] } }, set = null, cat = null;
    md.split('\n').forEach(function (line) {
      var m;
      if ((m = line.match(/^## Conjunto (AM\d)/))) { set = m[1]; cat = null; return; }
      if ((m = line.match(/^### (DS|AMP|CAB)\b/))) { cat = m[1]; return; }
      if (!set || !cat) return;
      if ((m = line.match(/^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|(?:\s*([^|]*?)\s*\|)?\s*$/))) {
        sets[set][cat].push({ n: +m[1], name: m[2], base: m[3], desc: m[4] || '' });
      } else if ((m = line.match(/^(\d+)\.\s+(.+)$/))) {
        sets[set][cat].push({ n: +m[1], name: m[2].replace(/\*/g, ''), base: '', desc: '' });
      }
    });
    ['AM4', 'AM3'].forEach(function (s) {
      ['DS', 'AMP', 'CAB'].forEach(function (c) {
        sets[s][c].forEach(function (it) { it.kind = kindOf(s, c, it); it.brand = brandOf(it); it.hay = norm(it.name + ' ' + it.base + ' ' + it.desc + ' ' + it.brand); });
      });
    });
    return sets;
  }
  ENHANCE['07a-lista-de-modelos-de-fabrica'] = function (prose, d) {
    var h = findHeading(prose, 'Conjunto AM4');
    if (!h) return;
    var data = parseModels(d.md);
    var n = h;
    while (n) { var nx = n.nextElementSibling; n.remove(); n = nx; }
    var state = { set: 'AM4', cat: 'AMP', kind: 'Todos', brand: 'Todas', q: '' };
    var CAT_LABEL = { DS: 'Drives (DS)', AMP: 'Amps', CAB: 'Gabinetes' };
    var box = el('<section class="mb" aria-label="Navegador de modelos"><h2 id="modelos">Navegador de modelos</h2>' +
      '<p>Filtre pelos 260 modelos de fábrica. O conjunto AM4 é o atual; o AM3 é o original. Os textos “baseado em” vêm do documento oficial da M-VAVE.</p>' +
      '<div class="mb-bar">' +
      '<div class="seg" data-k="set" role="group" aria-label="Conjunto"><button type="button" data-v="AM4">AM4 (atual)</button><button type="button" data-v="AM3">AM3</button></div>' +
      '<div class="seg" data-k="cat" role="group" aria-label="Tipo de modelo"><button type="button" data-v="DS">Drives</button><button type="button" data-v="AMP">Amps</button><button type="button" data-v="CAB">Gabinetes</button></div>' +
      '<label class="mb-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>' +
      '<span class="sr">Filtrar modelos</span><input type="search" name="filtro-modelos" autocomplete="off" spellcheck="false" placeholder="Ex.: Twin, 5150, Klon, V30…"></label></div>' +
      '<div class="chips" data-k="kind" role="group" aria-label="Instrumento"></div><div class="chips" data-k="brand" role="group" aria-label="Marca"></div>' +
      '<p class="mb-count" aria-live="polite"></p><ul class="mb-list"></ul></section>');
    prose.appendChild(box);
    var list = box.querySelector('.mb-list'), count = box.querySelector('.mb-count');
    function hl(s, q) {
      s = esc(s);
      if (!q) return s;
      var i = norm(s).indexOf(q);
      return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + q.length) + '</mark>' + s.slice(i + q.length);
    }
    function chips(kind, items, keyName, all) {
      var counts = {};
      items.forEach(function (it) { counts[it[keyName]] = (counts[it[keyName]] || 0) + 1; });
      var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      if (keys.length < 2) return '';
      return [all].concat(keys).map(function (k) {
        return '<button type="button" class="chip" data-v="' + esc(k) + '" aria-pressed="' + (state[kind] === k) + '">' + esc(k) +
          '<span class="c">' + (k === all ? items.length : counts[k]) + '</span></button>';
      }).join('');
    }
    function render() {
      var items = data[state.set][state.cat];
      box.querySelectorAll('.seg').forEach(function (s) {
        s.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(state[s.dataset.k] === b.dataset.v)); });
      });
      box.querySelector('[data-k="kind"]').innerHTML = chips('kind', items, 'kind', 'Todos');
      var byKind = items.filter(function (it) { return state.kind === 'Todos' || it.kind === state.kind; });
      box.querySelector('[data-k="brand"]').innerHTML = chips('brand', byKind, 'brand', 'Todas');
      var q = norm(state.q.trim());
      var res = byKind.filter(function (it) { return (state.brand === 'Todas' || it.brand === state.brand) && (!q || it.hay.indexOf(q) > -1); });
      count.textContent = res.length + (res.length === 1 ? ' modelo' : ' modelos') + ' em ' + CAT_LABEL[state.cat] + ', conjunto ' + state.set;
      list.innerHTML = res.length ? res.map(function (it) {
        return '<li class="mb-item"><span class="no">' + it.n + '</span><span class="nm" translate="no">' + hl(it.name, q) +
          '<small>' + esc(it.kind) + (it.brand !== 'Outras' ? ', ' + esc(it.brand) : '') + '</small></span><span class="info">' +
          (it.base ? '<span class="bs">' + hl(it.base, q) + '</span>' : '<span class="ds">Sem descrição oficial neste conjunto.</span>') +
          (it.desc && it.desc !== '—' ? '<span class="ds">' + hl(it.desc, q) + '</span>' : '') + '</span></li>';
      }).join('') : '<li class="mb-empty">Nenhum modelo com esse filtro. Limpe a busca ou escolha “Todas” nas marcas.</li>';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]');
      if (!b) return;
      var k = b.parentElement.dataset.k;
      state[k] = b.dataset.v;
      if (k === 'set' || k === 'cat') { state.kind = 'Todos'; state.brand = 'Todas'; }
      if (k === 'kind') state.brand = 'Todas';
      render();
    });
    box.querySelector('input').addEventListener('input', function (e) { state.q = e.target.value; render(); });
    render();
  };

  /* ================= busca (Ctrl+K) ================= */
  var INDEX = [];
  DOCS.forEach(function (d) {
    var parts = d.md.split(/\n(?=#{1,4} )/);
    parts.forEach(function (p, i) {
      var m = p.match(/^(#{1,4})\s+(.+)/);
      var title = m ? m[2].replace(/[*`]/g, '') : splitTitle(d.title).title;
      var level = m ? m[1].length : 1;
      var text = plain(p.replace(/^#{1,4}\s+.+/, ''));
      INDEX.push({ d: d, title: title, anchor: level > 1 ? slug(m[2]) : '', text: text, nt: norm(title), nx: norm(text) });
    });
  });
  // presets e modelos da base entram primeiro (em empate de pontos, aparecem antes)
  INDEX = EXT.searchItems.map(function (r) { r.nt = norm(r.title); r.nx = norm(r.text); return r; }).concat(INDEX);
  var pal = document.getElementById('palette'), pin = document.getElementById('paletteInput'),
    pres = document.getElementById('paletteResults'), pstat = document.getElementById('paletteStatus'), lastFocus = null, sel = 0;
  function openPalette() {
    lastFocus = document.activeElement; pal.hidden = false; pin.value = ''; runSearch(''); pin.focus();
  }
  function closePalette() { pal.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function runSearch(q) {
    var words = norm(q).split(/\s+/).filter(function (w) { return w.length > 1; });
    var res;
    if (!words.length) {
      res = DOCS.filter(function (d) { return d.id !== 'README'; }).map(function (d) { return { d: d, title: splitTitle(d.title).title, anchor: '', text: DESC[d.id] || '' }; });
      pstat.textContent = 'Digite para buscar em todo o guia. Use ↑ ↓ e Enter.';
    } else {
      res = INDEX.map(function (r) {
        var ok = words.every(function (w) { return r.nt.indexOf(w) > -1 || r.nx.indexOf(w) > -1; });
        if (!ok) return null;
        var score = words.reduce(function (s, w) { return s + (r.nt.indexOf(w) > -1 ? 5 : 0) + (r.nx.split(w).length - 1); }, 0);
        return { r: r, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 40).map(function (x) {
        var r = x.r, pos = norm(r.text).indexOf(words[0]);
        var snip = r.text.slice(Math.max(0, pos - 60), pos + 120);
        return { d: r.d, title: r.title, anchor: r.anchor, text: (pos > 60 ? '…' : '') + snip + '…' };
      });
      pstat.textContent = res.length ? res.length + ' resultado' + (res.length > 1 ? 's' : '') : 'Nada encontrado. Tente outra palavra, por exemplo “pedal”, “reverb” ou “salvar”.';
    }
    sel = 0;
    pres.innerHTML = res.map(function (r, i) {
      var page = r.d.id === 'README' ? 'Início' : splitTitle(r.d.title).title;
      return '<li role="option" aria-selected="' + (i === 0) + '"><a href="' + href(r.d.id, r.anchor) + '"><span class="pr-t">' + esc(r.title) + '</span>' +
        (r.title !== page ? ' <span class="pr-p">em ' + esc(page) + '</span>' : '') + (r.text ? '<span class="pr-s">' + esc(r.text) + '</span>' : '') + '</a></li>';
    }).join('');
  }
  function move(dlt) {
    var items = pres.querySelectorAll('li');
    if (!items.length) return;
    items[sel].setAttribute('aria-selected', 'false');
    sel = (sel + dlt + items.length) % items.length;
    items[sel].setAttribute('aria-selected', 'true');
    items[sel].scrollIntoView({ block: 'nearest' });
  }
  pin.addEventListener('input', function () { runSearch(pin.value); });
  pin.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { var a = pres.querySelectorAll('li')[sel]; if (a) { e.preventDefault(); location.hash = a.querySelector('a').getAttribute('href'); closePalette(); } }
  });
  pres.addEventListener('click', function (e) { if (e.target.closest('a')) closePalette(); });
  pal.addEventListener('click', function (e) { if (e.target === pal) closePalette(); });
  document.getElementById('searchBtn').addEventListener('click', openPalette);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (pal.hidden) openPalette(); else closePalette(); }
    else if (e.key === 'Escape') { if (!pal.hidden) closePalette(); else closeMenu(); }
    else if (e.key === '/' && pal.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openPalette(); }
  });

  /* ================= tema, menu, leitura ================= */
  var meta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.dataset.theme = t;
    if (meta) meta.setAttribute('content', t === 'light' ? '#e7eaee' : '#1a1e23');
  }
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  document.getElementById('themeBtn').addEventListener('click', function () {
    var t = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(t);
    try { localStorage.setItem('mk300-theme', t); } catch (e) {}
  });

  var menuBtn = document.getElementById('menuBtn'), scrim = document.getElementById('scrim');
  function openMenu() { nav.classList.add('open'); scrim.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); var a = nav.querySelector('[aria-current]') || nav.querySelector('a'); if (a) a.focus(); }
  function closeMenu() { if (!nav.classList.contains('open')) return; nav.classList.remove('open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () { if (nav.classList.contains('open')) closeMenu(); else openMenu(); });
  scrim.addEventListener('click', closeMenu);

  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ================= rotas ================= */
  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    closeMenu();
    show(parts[0] || 'README', parts.slice(1).join('/'));
  }
  buildNav();
  window.addEventListener('hashchange', route);
  route();
})();
