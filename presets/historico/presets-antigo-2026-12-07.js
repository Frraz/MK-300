// Fonte única dos presets do usuário (MK-300, firmware V076).
// Tudo o que aparece no site (Presets) e nas fichas meus-timbres/banco-*.md sai daqui.
// Depois de editar, rode atualizar-site.cmd (ou construir-site.js): ele valida cada preset
// contra docs/base-de-dados/mk300-v076.json e para se algum modelo/parâmetro não existir.
//
// Regras de escrita (iguais à tela do app):
// - modelo = nome COMO NA TELA (com o número na frente para AMP/DS-captura/CAB: "17FD_CH1").
// - parâmetro omitido = "deixe no padrão" (aparece esmaecido no site).
// - CAB: Low Cut em Hz (número), High Cut como a tela mostra ("7.0K").
// - EQ (Guitar EQ 6): dB, 0 = neutro.
// - DLY com Sync On: Time é a figura musical ("1/4", "1/4D", "1/8").
// - REV High Pass / Low Pass: 0–100 (sem Hz). Tail é global, não entra aqui.
'use strict';

const CTRL_PADRAO = {
  'Pedal 1 A': 'VOL · 0 → 100',
  'Pedal 1 B': 'WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar)',
  KNOB1: 'AMP · Gain',
  KNOB2: 'REV · Mix',
  KNOB3: 'DLY · Mix',
  CtrlA: 'DS liga/desliga',
  CtrlB: 'DLY liga/desliga',
};

const WAH_PEDAL = { on: false, modelo: 'Cry-Wah', p: { Gain: 60, Level: 60 } };
const VOL = { on: true, modelo: 'VOL', p: { VOL: 100 } };
const OFF = { on: false };

const categorias = {
  fabrica: { nome: 'Fábrica', cor: 'cinza', desc: 'Presets originais. Não mexer.' },
  clean: { nome: 'Clean para praticar', cor: 'azul', desc: 'Pentatônica, cromático, escalas. Pouco efeito para ouvir a mão.' },
  base: { nome: 'Base e ritmo', cor: 'verde', desc: 'Power chords e palhetada abafada, com ganho que não embola.' },
  solo: { nome: 'Solo, lead e riffs', cor: 'vermelho', desc: 'Notas que cantam e riffs com médio na frente.' },
  igreja: { nome: 'Igreja e louvor', cor: 'roxo', desc: 'Clean, crunch, solo e pad para o culto.' },
  musica: { nome: 'Músicas', cor: 'laranja', desc: 'Timbres feitos para uma música específica.' },
  livre: { nome: 'Livre', cor: 'vazio', desc: 'Espaço para as próximas músicas.' },
};

// Bancos 1–40. Bancos sem entrada aqui = livres.
const bancos = {
  1: { categoria: 'fabrica', titulo: 'Fábrica' },
  2: { categoria: 'fabrica', titulo: 'Fábrica' },
  3: { categoria: 'clean', titulo: 'Clean para praticar' },
  4: { categoria: 'base', titulo: 'Base e ritmo' },
  5: { categoria: 'solo', titulo: 'Solo, lead e riffs' },
  6: { categoria: 'igreja', titulo: 'Igreja e louvor' },
  7: { categoria: 'musica', titulo: 'Músicas 1' },
  8: { categoria: 'musica', titulo: 'Músicas 2' },
};

const presets = [
  // ------------------------------------------------------------ BANCO 3 · CLEAN
  {
    slot: 9, nome: 'CL CLASSIC', led: 'azul', categoria: 'clean', tags: ['clean', 'prática', 'Fender'],
    resumo: 'Clean clássico de Fender Twin, com um toque de mola. Quente, redondo e honesto.',
    vol: 60, pan: 'C', bpm: 90,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF, GATE: OFF, DS: OFF,
      AMP: { on: true, modelo: '17FD_CH1', p: { Gain: 30, Level: 60, Bass: 45, Middle: 50, Treble: 55, Reso: 0, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '18FD_TW1971', p: { Level: 75, 'Low Cut': 80, 'High Cut': '8.0K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Spring', p: { Decay: 35, Mix: 18 } },
      DLY: OFF, VOL,
    },
    controles: { CtrlA: 'livre (sem DS neste preset)' },
    porque: [
      'O Twin Reverb é o clean de referência: grave firme, agudo limpo e muita folga antes de saturar.',
      'Gain 30 deixa a palhetada forte "abrir" um pouco, sem distorcer. Bom para sentir a dinâmica.',
      'Spring curto dá o ar de amp de verdade sem esconder erro de nota.',
    ],
    ajustes: [
      ['Muito brilhante', 'AMP Treble 50 e Bright 40, ou CAB High Cut 7.0K'],
      ['Sem corpo com single coil', 'AMP Bass 50 e Middle 55'],
      ['Quer ouvir mais a mão (estudo puxado)', 'Use o 011 CL SECO'],
    ],
  },
  {
    slot: 10, nome: 'CL MODERN', led: 'azul', categoria: 'clean', tags: ['clean', 'prática', 'compressor', 'JC-120'],
    resumo: 'Clean atual: JC-120 brilhante, compressor leve e plate. Notas iguais e definidas.',
    vol: 60, pan: 'C', bpm: 90,
    modulos: {
      WAH: WAH_PEDAL,
      FX: { on: true, modelo: 'Compress', p: { Sustain: 40, Attack: 60, Level: 50, Blend: 55 } },
      GATE: OFF, DS: OFF,
      AMP: { on: true, modelo: '1J120_CL', p: { Gain: 35, Level: 60, Bass: 45, Middle: 50, Treble: 52, Reso: 0, Pres: 45, Bright: 45 } },
      CAB: { on: true, modelo: '77J120Rolnd', p: { Level: 75, 'Low Cut': 90, 'High Cut': '8.5K' } },
      EQ: OFF,
      MOD: { on: false, modelo: 'Chorus', p: { Speed: 0.8, Depth: 35, Mix: 30, Sync: 'Off' } },
      REV: { on: true, modelo: 'Plate', p: { Decay: 35, Mix: 15 } },
      DLY: OFF, VOL,
    },
    controles: { CtrlA: 'FX (Compress) liga/desliga', CtrlB: 'MOD (Chorus) liga/desliga' },
    porque: [
      'O JC-120 é o clean "de estúdio" dos anos 80 até hoje: transistor, sem saturar, muito definido.',
      'O compressor com Blend 55 iguala o volume das notas sem tirar o ataque (Attack 60 deixa a palhetada passar).',
      'O Chorus já vem configurado, mas desligado: ligue no CtrlB para o clean "anos 80".',
    ],
    ajustes: [
      ['Notas "esmagadas"', 'Compress Sustain 30 ou Blend 45'],
      ['Quer mais brilho de cristal', 'CAB High Cut 10.0K e AMP Bright 55'],
    ],
  },
  {
    slot: 11, nome: 'CL SECO', led: 'azul', categoria: 'clean', tags: ['clean', 'técnica', 'cromático', 'Vox'],
    resumo: 'Clean seco para técnica: quase sem reverb e sem compressor. Mostra cada erro de palhetada.',
    vol: 60, pan: 'C', bpm: 80,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF, GATE: OFF, DS: OFF,
      AMP: { on: true, modelo: '29VXO_CL', p: { Gain: 25, Level: 60, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 45, Bright: 45 } },
      CAB: { on: true, modelo: '17VOX_AC30', p: { Level: 75, 'Low Cut': 90, 'High Cut': '8.0K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 15, Mix: 6 } },
      DLY: OFF, VOL,
    },
    controles: { CtrlA: 'livre', CtrlB: 'livre' },
    porque: [
      'Sem compressor e sem delay, a diferença entre uma palhetada boa e uma ruim aparece na hora.',
      'O AC30 limpo tem médios presentes: cada nota do exercício cromático fica separada da outra.',
      'Room com Mix 6 só tira a sensação de "fone seco"; não cobre nada.',
    ],
    ajustes: [
      ['Treino com metrônomo', 'Ligue a bateria (DRUM) com o BPM do preset (80) e suba de 4 em 4'],
      ['Totalmente seco', 'Desligue o REV'],
    ],
  },
  {
    slot: 12, nome: 'CL AMBIENT', led: 'azul', categoria: 'clean', tags: ['clean', 'delay', 'reverb', 'prática'],
    resumo: 'Clean com delay e hall leves. Para improvisar na pentatônica e soar "grande" sem embolar.',
    vol: 60, pan: 'C', bpm: 80,
    modulos: {
      WAH: WAH_PEDAL,
      FX: { on: true, modelo: 'Compress', p: { Sustain: 35, Attack: 60, Level: 50, Blend: 50 } },
      GATE: OFF, DS: OFF,
      AMP: { on: true, modelo: '17FD_CH1', p: { Gain: 28, Level: 60, Bass: 45, Middle: 50, Treble: 52, Reso: 0, Pres: 45, Bright: 45 } },
      CAB: { on: true, modelo: '18FD_TW1971', p: { Level: 75, 'Low Cut': 90, 'High Cut': '7.5K' } },
      EQ: OFF,
      MOD: { on: true, modelo: 'Chorus', p: { Speed: 0.6, Depth: 30, Mix: 20, Sync: 'Off' } },
      REV: { on: true, modelo: 'Hall', p: { Decay: 45, Mix: 20 } },
      DLY: { on: true, modelo: 'Analog Stereo', p: { Time: '1/4', Fb: 25, Mix: 18, Sync: 'On' } },
      VOL,
    },
    controles: { CtrlA: 'MOD (Chorus) liga/desliga' },
    porque: [
      'O delay em 1/4 no BPM do preset preenche os espaços entre as frases do improviso.',
      'Analog tem repetições escuras: ficam atrás da nota, não competem com ela.',
      'Hall Mix 20 e Decay 45 dão espaço sem virar "catedral".',
    ],
    ajustes: [
      ['Tocando com uma base (backing track)', 'Pise TAP no andamento da base para o delay acompanhar'],
      ['Delay atrapalhando o estudo', 'CtrlB desliga o DLY'],
    ],
  },

  // ------------------------------------------------------------ BANCO 4 · BASE
  {
    slot: 13, nome: 'BS CRUNCH', led: 'verde', categoria: 'base', tags: ['base', 'crunch', 'rock', 'Marshall'],
    resumo: 'Crunch de rock: Marshall JCM800 com ganho moderado. Acordes abertos e power chords soam separados.',
    vol: 60, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 20, Bias: 0, Detect: 'Input' } },
      DS: OFF,
      AMP: { on: true, modelo: '23J800_OD', p: { Gain: 45, Level: 55, Bass: 50, Middle: 60, Treble: 55, Reso: 0, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '10MAR1960_412', p: { Level: 80, 'Low Cut': 90, 'High Cut': '7.5K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 25, Mix: 10 } },
      DLY: OFF, VOL,
    },
    porque: [
      'O JCM800 é o crunch "de rock" por excelência: médio na frente, grave seco.',
      'Gain 45 = acorde aberto ainda soa nota por nota. Para mais peso, use o 014.',
      'Diminuindo o volume da guitarra, ele limpa: bom para treinar dinâmica.',
    ],
    ajustes: [
      ['Mais peso sem embolar', 'Ligue o DS com 22TS-9 (Gain 0, Level 100) em vez de subir o Gain do amp'],
      ['Muito agudo', 'CAB High Cut 6.5K'],
    ],
  },
  {
    slot: 14, nome: 'BS DRIVE', led: 'verde', categoria: 'base', tags: ['base', 'drive', 'pop-punk', 'Paramore'],
    resumo: 'Drive médio de pop-punk/rock alternativo. Power chords encorpados e claros (bases de Paramore).',
    vol: 60, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 30, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 10, Level: 90, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '55JVM_OD_FG', p: { Gain: 55, Level: 55, Bass: 50, Middle: 55, Treble: 55, Reso: 15, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '2JVM_1960_57', p: { Level: 80, 'Low Cut': 90, 'High Cut': '7.5K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 20, Mix: 8 } },
      DLY: OFF, VOL,
    },
    porque: [
      'Um Tube Screamer na frente de um Marshall JVM aperta o grave e deixa o acorde "pronto", sem fuzz.',
      'É o meio-termo entre o crunch (013) e o pesado (015): o mais versátil para cantar junto.',
    ],
    ajustes: [
      ['Embolando em acordes cheios', 'CAB Low Cut 110 e AMP Bass 45'],
      ['Mais agressivo', 'DS Gain 25'],
    ],
  },
  {
    slot: 15, nome: 'BS HEAVY', led: 'verde', categoria: 'base', tags: ['base', 'high gain', 'nu-metal', 'Mesa'],
    resumo: 'High gain controlado: Rectifier com Tube Screamer na frente e gate. Pesado, mas cada palhetada aparece.',
    vol: 60, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 40, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 0, Level: 100, Bass: 40, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '16MES_RED', p: { Gain: 55, Level: 55, Bass: 55, Middle: 45, Treble: 55, Reso: 20, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '11MESA_412_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 1, '200Hz': -1, '400Hz': -2, '800Hz': 0, '1.6kHz': 1, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 20, Mix: 6 } },
      DLY: OFF, VOL,
    },
    porque: [
      'O truque clássico do metal: TS com Gain 0 e Level 100 não distorce mais, ele aperta o grave antes do amp.',
      'Gain do amp em 55, e não 80: com banda, menos ganho soa mais pesado (as notas não viram massa).',
      'High Cut 7.0K e EQ 3,2 kHz −1 seguram o chiado agudo que você não gosta.',
    ],
    ajustes: [
      ['Chiado com a guitarra parada', 'GATE Gate +5 até sumir (não passe de 55)'],
      ['Quer mais "chug"', 'AMP Reso 30 e EQ 100 Hz +2'],
    ],
  },
  {
    slot: 16, nome: 'BS DROP B', led: 'verde', categoria: 'base', tags: ['base', 'high gain', 'Drop B', 'Pitch shifter', 'Slipknot'],
    resumo: 'O 015 afinado 3 semitons abaixo. Com a 6ª corda em D, vira Drop B (Before I Forget e afins).',
    vol: 60, pan: 'C', bpm: 120,
    afinacao: 'Guitarra em Drop D (só a 6ª corda em D) + Pitch shifter −3 = Drop B',
    modulos: {
      WAH: WAH_PEDAL,
      FX: { on: true, modelo: 'Pitch shifter', p: { Semi: -3 } },
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 40, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 0, Level: 100, Bass: 40, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '16MES_RED', p: { Gain: 55, Level: 55, Bass: 50, Middle: 45, Treble: 55, Reso: 20, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '11MESA_412_57', p: { Level: 80, 'Low Cut': 110, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 0, '200Hz': -1, '400Hz': -2, '800Hz': 0, '1.6kHz': 1, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 20, Mix: 6 } },
      DLY: OFF, VOL,
    },
    controles: { CtrlA: 'FX (Pitch shifter) liga/desliga' },
    porque: [
      'Só o Pitch shifter (−3) transforma E padrão em C# padrão. Para Drop B, a 6ª corda precisa estar em D.',
      'O FX fica no começo da cadeia: o pitch rastreia melhor o sinal limpo, antes do drive.',
      'Low Cut 110 e Bass 50: 3 semitons abaixo, o grave embola mais fácil.',
    ],
    ajustes: [
      ['Som "sintético" em acordes', 'Normal no pitch digital; com riffs de uma corda ele disfarça bem'],
      ['Voltar para as outras músicas', 'Afine a 6ª corda de novo em E'],
    ],
  },

  // ------------------------------------------------------------ BANCO 5 · SOLO
  {
    slot: 17, nome: 'LD MELODIC', led: 'vermelho', categoria: 'solo', tags: ['solo', 'lead', 'melódico', 'Angra', 'Marshall'],
    resumo: 'Lead melódico e "cantado", com sustain longo, delay e hall. Inspirado no solo harmônico de Rebirth (Angra).',
    referencia: 'Angra, "Rebirth": o solo mais melódico, de 4:18 a 4:48 do vídeo indicado pelo usuário.',
    vol: 66, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 25, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '2TS8', p: { Gain: 10, Level: 90, Bass: 40, Middle: 60, Treble: 45, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '39JV410_BOOST', p: { Gain: 55, Level: 55, Bass: 45, Middle: 62, Treble: 50, Reso: 10, Pres: 45, Bright: 60 } },
      CAB: { on: true, modelo: '2JVM_1960_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': -1, '200Hz': 0, '400Hz': 0, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Hall', p: { Decay: 55, Mix: 20 } },
      DLY: { on: true, modelo: 'Analog Stereo', p: { Time: '1/4', Fb: 30, Mix: 22, Sync: 'On' } },
      VOL,
    },
    porque: [
      'Solos melódicos de metal melódico pedem sustain e médio na frente, não excesso de ganho.',
      'Marshall JVM com Tube Screamer: as notas longas "florescem" e a palhetada continua clara nas partes rápidas.',
      'Delay em 1/4 com Fb 30 dá a cauda das notas longas; o Hall coloca o solo "no palco".',
      'Sobre o equipamento: a pesquisa não achou fonte confiável do amp usado nesse show. O timbre é inspirado no som, não uma cópia.',
    ],
    ajustes: [
      ['Notas rápidas embolando no delay', 'DLY Mix 15 ou Fb 20'],
      ['Mais "violino"', 'Use o captador do braço e AMP Treble 45'],
      ['Quer mais ganho para a fritação', 'DS Gain 25 (não suba o AMP)'],
    ],
    fontes: [
      { t: 'Vídeo de referência (solo em 4:18–4:48)', u: 'https://www.youtube.com/watch?v=yMvuk1NFnnw' },
      { t: 'Kiko Loureiro: equipamento citado pela comunidade (não específico de Rebirth)', u: 'https://equipboard.com/kiko-loureiro' },
    ],
  },
  {
    slot: 18, nome: 'LD SHRED', led: 'vermelho', categoria: 'solo', tags: ['solo', 'lead', 'high gain', 'Bogner'],
    resumo: 'Lead high gain, liso e encorpado, para fritação e legato. Herdeiro do LD CHERRY (107), sem agudo áspero.',
    vol: 66, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL,
      FX: { on: true, modelo: 'Compress', p: { Sustain: 30, Attack: 60, Level: 50, Blend: 40 } },
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 20, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '2TS8', p: { Gain: 10, Level: 90, Bass: 40, Middle: 60, Treble: 45, Reso: 0, Pres: 50, Bright: 100 } },
      AMP: { on: true, modelo: '88BOG_SOLO', p: { Gain: 50, Level: 55, Bass: 50, Middle: 62, Treble: 50, Reso: 10, Pres: 45, Bright: 70 } },
      CAB: { on: true, modelo: '32BGN412V30', p: { Level: 80, 'Low Cut': 100, 'High Cut': '6.5K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': -1, '200Hz': 0, '400Hz': 0, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -2 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Hall', p: { Decay: 50, Mix: 18 } },
      DLY: { on: true, modelo: 'Duck Stereo', p: { Time: '1/4', Fb: 30, Mix: 25, Sync: 'On' } },
      VOL,
    },
    porque: [
      'O Bogner Shiva em modo solo é liso por natureza; o High Cut 6.5K e o EQ 3,2 kHz −2 tiram o "chiado de abelha".',
      'O compressor leve (Blend 40) iguala o legato sem achatar a palhetada.',
      'Duck delay: as repetições abaixam enquanto você toca e sobem nas pausas. Fritação sem embolar.',
    ],
    ajustes: [
      ['Faltando agressividade', 'AMP Pres 55 e CAB High Cut 7.5K'],
      ['Sustain demais ou chiado', 'Desligue o FX (Compress) ou suba o GATE para Gate 30'],
    ],
  },
  {
    slot: 19, nome: 'RF THRASH', led: 'vermelho', categoria: 'solo', tags: ['riff', 'thrash', 'Megadeth', 'Marshall'],
    resumo: 'Riff de thrash "à moda antiga": JCM800 empurrado por Tube Screamer, médio alto, palhetada abafada seca.',
    vol: 62, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 35, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 0, Level: 100, Bass: 40, Middle: 60, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '24J800_DS', p: { Gain: 55, Level: 55, Bass: 50, Middle: 60, Treble: 58, Reso: 10, Pres: 50, Bright: 55 } },
      CAB: { on: true, modelo: '10MAR1960_412', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 0, '200Hz': -1, '400Hz': -1, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 20, Mix: 6 } },
      DLY: OFF, VOL,
    },
    porque: [
      'O thrash dos anos 80/90 é Marshall com boost: médio alto (800 Hz), grave apertado e ganho menor do que parece.',
      'Palhetada abafada (palm mute) precisa de ataque rápido: por isso o TS na frente e o gate moderado.',
    ],
    ajustes: [
      ['Mais moderno', 'AMP 67EHV5150_DS e CAB 27G12-EVH'],
      ['Riff "magro"', 'AMP Bass 55 e Reso 20'],
    ],
  },
  {
    slot: 20, nome: 'RF ROCK90', led: 'vermelho', categoria: 'solo', tags: ['riff', 'rock BR anos 90', 'DS-1', 'Marshall'],
    resumo: 'Riff de rock/metal brasileiro anos 90: DS-1 empurrando JCM900. Já com a revisão "menos rasgado" do Débil Metal.',
    vol: 62, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 30, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '3DS1', p: { Gain: 18, Level: 90, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 60 } },
      AMP: { on: true, modelo: '4J900_HV', p: { Gain: 50, Level: 55, Bass: 50, Middle: 60, Treble: 55, Reso: 15, Pres: 45, Bright: 60 } },
      CAB: { on: true, modelo: '2JVM_1960_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '6.5K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 0, '200Hz': -1, '400Hz': 0, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -2 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 25, Mix: 8 } },
      DLY: OFF, VOL,
    },
    porque: [
      'Mesma receita do Débil Metal (DS-1 + JCM900), já com os ajustes da sua primeira avaliação: o 105 ficou "rasgado e agudo demais".',
      'DS Gain 18, Bright 60, AMP Gain 50, Pres 45, High Cut 6.5K e EQ 3,2 kHz −2: menos areia, mesmo peso.',
    ],
    ajustes: [
      ['Ainda agudo', 'DS Treble 45 e AMP Bright 50'],
      ['Ficou "fofo"', 'CAB High Cut 7.0K'],
    ],
  },

  // ------------------------------------------------------------ BANCO 6 · IGREJA
  {
    slot: 21, nome: 'IG CLEAN', led: 'azul', categoria: 'igreja', tags: ['igreja', 'clean', 'worship', 'delay 1/4D'],
    resumo: 'Clean de louvor: Twin com compressor, chorus suave, delay pontuado e hall.',
    vol: 60, pan: 'C', bpm: 72,
    modulos: {
      WAH: WAH_PEDAL,
      FX: { on: true, modelo: 'Compress', p: { Sustain: 45, Attack: 60, Level: 50, Blend: 60 } },
      GATE: OFF, DS: OFF,
      AMP: { on: true, modelo: '17FD_CH1', p: { Gain: 28, Level: 60, Bass: 45, Middle: 55, Treble: 55, Reso: 0, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '18FD_TW1971', p: { Level: 75, 'Low Cut': 90, 'High Cut': '8.0K' } },
      EQ: OFF,
      MOD: { on: true, modelo: 'Chorus', p: { Speed: 0.8, Depth: 35, Mix: 25, Sync: 'Off' } },
      REV: { on: true, modelo: 'Hall', p: { Decay: 50, Mix: 22 } },
      DLY: { on: true, modelo: 'Dtype Stereo', p: { Time: '1/4D', Fb: 25, Mix: 18, Sync: 'On' } },
      VOL,
    },
    controles: { CtrlA: 'MOD (Chorus) liga/desliga' },
    porque: [
      'O delay 1/4 pontuado (1/4D) é o som do louvor moderno: preenche entre as palhetadas, no tempo da música.',
      'BPM 72 é só o ponto de partida: pise TAP no andamento de cada música.',
      'Na igreja o salão já reverbera: Hall Mix 22 é o máximo; em lugar seco pode subir.',
    ],
    ajustes: [
      ['Delay fora do tempo', 'TAP no andamento da música (ou ligue o Global BPM)'],
      ['Som "embolado" no PA', 'REV Mix 15 e DLY Mix 15'],
    ],
  },
  {
    slot: 22, nome: 'IG CRUNCH', led: 'verde', categoria: 'igreja', tags: ['igreja', 'crunch', 'worship', 'Vox'],
    resumo: 'Crunch de louvor: AC30 com Tube Screamer leve. Acordes abertos com brilho e sem embolar.',
    vol: 60, pan: 'C', bpm: 72,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 15, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 10, Level: 85, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '30VXO_OD', p: { Gain: 45, Level: 55, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '17VOX_AC30', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.5K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Plate', p: { Decay: 40, Mix: 15 } },
      DLY: { on: true, modelo: 'Analog Stereo', p: { Time: '1/4D', Fb: 20, Mix: 15, Sync: 'On' } },
      VOL,
    },
    porque: [
      'O AC30 levemente saturado é o crunch "de igreja": brilho nos acordes abertos e dinâmica na mão.',
      'Low Cut 100 deixa o grave para o baixo e o teclado.',
    ],
    ajustes: [
      ['Muito drive para o refrão calmo', 'Abaixe o volume da guitarra: ele limpa'],
      ['Precisa de mais drive no refrão', 'DS Gain 25'],
    ],
  },
  {
    slot: 23, nome: 'IG LEAD', led: 'vermelho', categoria: 'igreja', tags: ['igreja', 'solo', 'worship', 'Dumble'],
    resumo: 'Solo de louvor: Dumble com Tube Screamer, médio redondo, delay e hall. Melodias simples que cantam.',
    vol: 65, pan: 'C', bpm: 72,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 20, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '2TS8', p: { Gain: 20, Level: 85, Bass: 40, Middle: 60, Treble: 45, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '62JAZZ_OD', p: { Gain: 50, Level: 55, Bass: 45, Middle: 60, Treble: 50, Reso: 0, Pres: 45, Bright: 55 } },
      CAB: { on: true, modelo: '2JVM_1960_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Hall', p: { Decay: 55, Mix: 22 } },
      DLY: { on: true, modelo: 'Dtype Stereo', p: { Time: '1/4D', Fb: 30, Mix: 22, Sync: 'On' } },
      VOL,
    },
    porque: [
      'O Dumble (Borderline Special) é o overdrive "vocal" de muitos guitarristas de louvor e fusion: médio redondo, sem aspereza.',
      'Preset Vol 65: o solo fica uns 2 dB acima da base sem precisar mexer no pedal.',
    ],
    ajustes: [
      ['Solo some na banda', 'Preset Vol 68 ou EQ ligado com 800 Hz +2'],
      ['Muito longo/ambiente', 'REV Mix 15 e DLY Fb 20'],
    ],
  },
  {
    slot: 24, nome: 'IG PAD', led: 'roxo', categoria: 'igreja', tags: ['igreja', 'ambiente', 'pad', 'shimmer', 'swell'],
    resumo: 'Pad de ambiente: clean com shimmer longo e delay. Use o pedal de volume para entradas suaves ("violino").',
    vol: 60, pan: 'C', bpm: 72,
    modulos: {
      WAH: WAH_PEDAL,
      FX: { on: true, modelo: 'Compress', p: { Sustain: 50, Attack: 50, Level: 50, Blend: 60 } },
      GATE: OFF, DS: OFF,
      AMP: { on: true, modelo: '17FD_CH1', p: { Gain: 25, Level: 60, Bass: 40, Middle: 50, Treble: 50, Reso: 0, Pres: 40, Bright: 45 } },
      CAB: { on: true, modelo: '18FD_TW1971', p: { Level: 75, 'Low Cut': 120, 'High Cut': '7.0K' } },
      EQ: OFF,
      MOD: { on: true, modelo: 'Chorus', p: { Speed: 0.5, Depth: 40, Mix: 30, Sync: 'Off' } },
      REV: { on: true, modelo: 'Shimmer', p: { Decay: 75, Mix: 40 } },
      DLY: { on: true, modelo: 'Dtype Stereo', p: { Time: '1/4D', Fb: 40, Mix: 25, Sync: 'On' } },
      VOL,
    },
    controles: { 'Pedal 1 A': 'VOL · 0 → 100 (swells: toque com o pedal fechado e abra devagar)', CtrlA: 'MOD (Chorus) liga/desliga' },
    porque: [
      'Shimmer = reverb com oitava acima: vira um "colchão" atrás do teclado na ministração.',
      'Low Cut 120 no CAB: o pad não pode disputar grave com ninguém.',
      'Os parâmetros extras do Shimmer (Tone, Pitch) ficam no padrão até você conferir na tela (faltou print).',
      'Para o pad continuar ao trocar de preset: Glob → TAIL → Reverb = Auto (ajuste global, uma vez só).',
    ],
    ajustes: [
      ['Pad alto demais', 'REV Mix 30 (KNOB2)'],
      ['Quer o efeito "corda" automático', 'Troque o REV por Swell (entra sozinho atrás da nota)'],
    ],
  },

  // ------------------------------------------------------------ BANCO 7 · MÚSICAS
  {
    slot: 25, nome: 'BIF SOLO', led: 'vermelho', categoria: 'musica', tags: ['Slipknot', 'Jim Root', 'solo', 'wah', 'Drop B'],
    musica: { titulo: 'Before I Forget', artista: 'Slipknot (2004) · solo do Jim Root' },
    resumo: 'Solo de Before I Forget: Rectifier cantando, wah "estacionado" no pedal e Drop B via Pitch shifter.',
    afinacao: 'Guitarra em Drop D (6ª corda em D) + Pitch shifter −3 = Drop B, igual à tab',
    vol: 68, pan: 'C', bpm: 120,
    modulos: {
      WAH: { on: true, modelo: 'Cry-Wah', p: { Value: 60, Gain: 60, Level: 55 } },
      FX: { on: true, modelo: 'Pitch shifter', p: { Semi: -3 } },
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 30, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: 'MW-808', p: { Gain: 10, Tone: 50, Level: 100 } },
      AMP: { on: true, modelo: '100MES_CH3_AM', p: { Gain: 58, Level: 55, Bass: 50, Middle: 58, Treble: 52, Reso: 20, Pres: 50, Bright: 45 } },
      CAB: { on: true, modelo: '11MESA_412_57', p: { Level: 80, 'Low Cut': 110, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 0, '200Hz': -1, '400Hz': -1, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Plate', p: { Decay: 40, Mix: 12 } },
      DLY: { on: true, modelo: 'Analog Stereo', p: { Time: '1/4', Fb: 25, Mix: 15, Sync: 'On' } },
      VOL,
    },
    controles: {
      'Pedal 1 A': 'WAH · Value 0 → 100 (o preset já entra no wah)',
      'Pedal 1 B': 'VOL (pise na ponta para trocar)',
      CtrlA: 'WAH liga/desliga (para as partes sem wah)',
    },
    porque: [
      'Jim Root usa Cry Baby no solo, muitas vezes "estacionado" um pouco depois do meio: a nota fica fanhosa.',
      'Rectifier (MES_CH3) com MW-808 na frente: o solo canta sem perder o peso da música.',
      'High Cut 7.0K segura o chiado agudo que o wah realça.',
      'Mesmo timbre do antigo 083/109, agora revisado pela base V076 (Bias 0, REV sem Hz).',
    ],
    ajustes: [
      ['Sem pedal livre', 'Deixe WAH Value fixo em 60 e não atribua o pedal'],
      ['Pitch "estranho" nos bends', 'Normal no pitch digital; toque mais limpo ou use guitarra afinada em Drop B'],
    ],
    fontes: [{ t: 'Pesquisa anterior: PACK Rock/Metal v1 (arquivo)', u: '../meus-timbres/arquivo/PACK-ROCK-METAL-v1.md' }],
  },
  {
    slot: 26, nome: 'SYMPHONY', led: 'vermelho', categoria: 'musica', tags: ['Megadeth', 'riff', 'thrash', 'Marshall'],
    musica: { titulo: 'Symphony of Destruction', artista: 'Megadeth (Countdown to Extinction, 1992) · riff de introdução' },
    resumo: 'Riff de introdução de Symphony of Destruction: Marshall com boost, médio alto e palm mute seco e marcado.',
    afinacao: 'A conferir na tab/gravação antes de tocar (a pesquisa não achou fonte firme).',
    vol: 62, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 35, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 5, Level: 100, Bass: 40, Middle: 60, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '24J800_DS', p: { Gain: 58, Level: 55, Bass: 50, Middle: 62, Treble: 60, Reso: 10, Pres: 50, Bright: 55 } },
      CAB: { on: true, modelo: '10MAR1960_412', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 1, '200Hz': -1, '400Hz': -1, '800Hz': 2, '1.6kHz': 2, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 20, Mix: 6 } },
      DLY: OFF, VOL,
    },
    porque: [
      'O riff é lento e cheio de pausas: o som precisa de ataque e médio, e de silêncio entre as notas (gate 35).',
      'Fontes de guitarristas indicam Marshall de alto ganho com humbucker na ponte; não há confirmação do amp exato do álbum.',
      'TS-9 com Gain 5 aperta o grave e deixa cada nota do riff "estalar".',
    ],
    ajustes: [
      ['Mais parecido com o Megadeth de hoje', 'AMP 56JVM_DS_FG (JVM) com os mesmos valores'],
      ['Riff "magro"', 'AMP Bass 55, EQ 100 Hz +2'],
    ],
    fontes: [
      { t: 'Bonedo: riff em notas e tabs (humbucker na ponte, amp com ganho)', u: 'https://www.bonedo.de/artikel/die-besten-gitarrenriffs-in-noten-und-tabs-megadeth-symphony-of-destruction/' },
      { t: 'MusicRadar: Dave Mustaine ensina Symphony of Destruction', u: 'https://www.musicradar.com/news/dave-mustaine-guitar-lesson' },
      { t: 'Guitar Chalk: ajustes de amp estilo Megadeth (não oficial)', u: 'https://www.guitarchalk.com/megadeth-dave-mustaine-amp-settings/' },
    ],
  },
  {
    slot: 27, nome: 'DECODE BS', led: 'verde', categoria: 'musica', tags: ['Paramore', 'base', 'rock alternativo', 'Drop D'],
    musica: { titulo: 'Decode', artista: 'Paramore (trilha de Crepúsculo, 2008) · base' },
    resumo: 'Base de Decode: drive médio-alto, encorpado e com brilho controlado, para os acordes pesados do refrão.',
    afinacao: 'Drop D na maioria das tabs (algumas dizem Drop C#; aí use Pitch shifter −1). Confira na gravação.',
    vol: 60, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 30, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 5, Level: 95, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '98MES_CH2_AMP', p: { Gain: 50, Level: 55, Bass: 55, Middle: 50, Treble: 55, Reso: 20, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '11MESA_412_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.5K' } },
      EQ: OFF, MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 25, Mix: 10 } },
      DLY: OFF, VOL,
    },
    porque: [
      'Blogs de equipamento citam Marshall e Mesa Rectifier na era Riot/Decode, sem confirmação oficial. Fui de Rectifier no canal 2, que é mais "aberto" que o canal 3 do metal.',
      'Gain 50 com TS na frente: acordes em Drop D soam cheios sem virar massa.',
      'Base e solo ficam no mesmo banco: troca com um pisão (027 → 028).',
    ],
    ajustes: [
      ['Verso mais limpo', 'Abaixe o volume da guitarra para ~7'],
      ['Mais peso no refrão', 'AMP Gain 58 e Reso 30'],
    ],
    fontes: [
      { t: 'Tabs de Decode (Drop D na maioria)', u: 'https://tabs.ultimate-guitar.com/tab/paramore/decode-tabs-740129' },
      { t: 'Guitar Chalk: ajustes para Decode (não oficial)', u: 'https://www.guitarchalk.com/amp-settings-decode-paramore/' },
      { t: 'Equipboard: Josh Farro', u: 'https://equipboard.com/pros/josh-farro' },
    ],
  },
  {
    slot: 28, nome: 'DECODE LD', led: 'vermelho', categoria: 'musica', tags: ['Paramore', 'solo', 'lead', 'Drop D'],
    musica: { titulo: 'Decode', artista: 'Paramore (2008) · partes de solo e melodia' },
    resumo: 'Versão lead do 027: mais médio, um pouco mais de ganho, delay e reverb para as melodias.',
    afinacao: 'Mesma do 027 (Drop D na maioria das tabs).',
    vol: 66, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 25, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '22TS-9', p: { Gain: 15, Level: 95, Bass: 40, Middle: 60, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } },
      AMP: { on: true, modelo: '98MES_CH2_AMP', p: { Gain: 55, Level: 55, Bass: 50, Middle: 60, Treble: 52, Reso: 15, Pres: 45, Bright: 50 } },
      CAB: { on: true, modelo: '11MESA_412_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': -1, '200Hz': 0, '400Hz': 0, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -1 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Plate', p: { Decay: 40, Mix: 15 } },
      DLY: { on: true, modelo: 'Analog Stereo', p: { Time: '1/4', Fb: 25, Mix: 18, Sync: 'On' } },
      VOL,
    },
    porque: [
      'Mesmo amp da base (as duas partes soam como a mesma guitarra), com médio +2 dB em 800 Hz para a melodia furar a banda.',
      'Preset Vol 66: o solo fica acima da base sem mexer no pedal.',
    ],
    ajustes: [['Delay fora do tempo', 'TAP no andamento da música']],
    fontes: [{ t: 'Tabs de Decode', u: 'https://tabs.ultimate-guitar.com/tab/paramore/decode-tabs-740129' }],
  },

  // ------------------------------------------------------------ BANCO 8 · MÚSICAS
  {
    slot: 29, nome: 'DEBIL RIFF', led: 'vermelho', categoria: 'musica', tags: ['Mamonas Assassinas', 'riff', 'DS-1', 'Marshall'],
    musica: { titulo: 'Débil Metal', artista: 'Mamonas Assassinas (1995) · riff inicial' },
    resumo: 'Riff inicial de Débil Metal: DS-1 empurrando JCM900, médio alto. Versão revisada do antigo 105 (menos rasgado).',
    vol: 64, pan: 'C', bpm: 120,
    modulos: {
      WAH: WAH_PEDAL, FX: OFF,
      GATE: { on: true, modelo: 'AI Gate', p: { Gate: 30, Bias: 0, Detect: 'Input' } },
      DS: { on: true, modelo: '3DS1', p: { Gain: 18, Level: 90, Bass: 45, Middle: 55, Treble: 50, Reso: 0, Pres: 50, Bright: 60 } },
      AMP: { on: true, modelo: '4J900_HV', p: { Gain: 50, Level: 55, Bass: 50, Middle: 65, Treble: 55, Reso: 20, Pres: 45, Bright: 60 } },
      CAB: { on: true, modelo: '2JVM_1960_57', p: { Level: 80, 'Low Cut': 100, 'High Cut': '6.5K' } },
      EQ: { on: true, modelo: 'Guitar EQ 6', p: { '100Hz': 0, '200Hz': -1, '400Hz': 0, '800Hz': 3, '1.6kHz': 2, '3.2kHz': -2 } },
      MOD: OFF,
      REV: { on: true, modelo: 'Room', p: { Decay: 25, Mix: 10 } },
      DLY: { on: true, modelo: 'Analog Stereo', p: { Time: '1/8', Fb: 15, Mix: 10, Sync: 'On' } },
      VOL,
    },
    porque: [
      'Fontes de fãs citam Marshall JCM900 e Boss DS-1 (às vezes TS808 e wah Vox) com o Bento Hinoto. Não é confirmado oficialmente.',
      'Aplicada a revisão que você pediu depois do primeiro teste: DS Gain 18 e Bright 60, AMP Gain 50, Pres 45, High Cut 6.5K, EQ 3,2 kHz −2.',
      'Delay curtíssimo e baixo: só dá corpo, não se ouve como eco. Desligue com o CtrlB se quiser seco.',
    ],
    ajustes: [
      ['Quer mais pesado', 'DS Gain +10 primeiro; AMP no máximo 60'],
      ['DS-1 com botão Tone', 'Troque por MW-DS1 · Gain 40 · Tone 45 · Level 70 e compare'],
    ],
    fontes: [
      { t: 'Equipboard: Bento Hinoto (lista da comunidade)', u: 'https://equipboard.com/pros/bento-hinoto' },
      { t: 'Ficha antiga 105–106 (arquivo)', u: '../meus-timbres/arquivo/105-106-DEBIL-METAL.md' },
    ],
  },
];

module.exports = { categorias, bancos, presets, CTRL_PADRAO };
