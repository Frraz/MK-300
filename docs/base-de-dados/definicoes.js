// Base de dados da MK-300 · firmware V076 · fonte única de verdade.
// Edite AQUI e rode:  construir-base.js  (gera mk300-v076.json e docs/18-base-de-dados-mk300.md)
//
// Status de cada informação (do mais forte para o mais fraco):
//   tela     = visto nos prints do app MK300 v76 (07/12/2026; transcritos no doc 18, imagens removidas em 11/12/2026)
//   aparelho = conferido pelo usuário na pedaleira V076 (06/12/2026)
//   oficial  = documento oficial M-VAVE (Effects Description V69+, NEW DS LIST V073, notas de versão),
//              ainda não visto na tela da V076
//   duvida   = incerto ou contraditório: conferir na tela antes de usar num preset
//
// Nomes de AMP, DS (capturas) e CAB NÃO ficam aqui: são lidos de mk300_am4_ampCab.bin
// (idênticos, letra por letra, aos 62 prints).

const DS_PARAMS_CAPTURA = ['Gain', 'Level', 'Bass', 'Middle', 'Treble', 'Reso', 'Pres', 'Bright'];

module.exports = {
  firmware: 'V076',
  data: '2026-12-07',
  ordemCadeia: ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB', 'EQ', 'MOD', 'REV', 'DLY', 'VOL'],
  ordemCadeiaStatus: 'tela',
  ordemCadeiaNota: 'Ordem padrão mostrada no app; a cadeia pode ser reordenada. No app o REV aparece ANTES do DLY.',

  porPreset: [
    { nome: 'Preset Vol', faixa: '0–100', status: 'tela' },
    { nome: 'Pan', faixa: 'L…C…R', status: 'tela' },
    { nome: 'BPM', faixa: 'número, com TAP', status: 'tela' },
  ],

  modulos: [
    {
      id: 'WAH', status: 'tela',
      modelos: [
        { nome: 'X-Wah', params: ['Value', 'Gain', 'Level'], ps: 'tela', padrao: 'Value 50 · Gain 50 · Level 50' },
        { nome: 'Funk-Wah', params: ['Value', 'Gain', 'Level'], ps: 'oficial' },
        { nome: 'Slide-Wah', params: ['Value', 'Gain', 'Level'], ps: 'oficial' },
        { nome: 'Cry-Wah', params: ['Value', 'Gain', 'Level'], ps: 'oficial' },
        { nome: 'Wah-Wah', params: ['Speed', 'Q', 'Mix', 'Width', 'Level', 'Sync'], ps: 'oficial', nota: 'auto-wah' },
        { nome: 'Sense-Wah', params: ['Sense', 'Attack', 'Q', 'fPeak', 'Mix', 'Width', 'Level'], ps: 'oficial', nota: 'touch wah / envelope' },
      ],
    },
    {
      id: 'FX', status: 'tela',
      modelos: [
        { nome: 'Wah-Wah', params: ['Speed', 'Q', 'Mix', 'Width', 'Level', 'Sync'], ps: 'oficial' },
        { nome: 'Lofi', params: ['Bit', 'filter', 'Level'], ps: 'oficial' },
        { nome: 'Sense-Wah', params: ['Sense', 'Attack', 'Q', 'fPeak', 'Mix', 'Width', 'Level'], ps: 'oficial' },
        { nome: 'Boost', params: ['Gain', 'Level'], ps: 'oficial' },
        { nome: 'A Boost', params: ['Gain', 'Bass', 'Mid', 'Treble', 'Level'], ps: 'oficial', nota: 'ênfase nos agudos' },
        { nome: 'E Boost', params: ['Gain', 'Bass', 'Mid', 'Treble', 'Level'], ps: 'oficial', nota: 'ênfase nos médios' },
        { nome: 'B Boost', params: ['Gain', 'Bass', 'Mid', 'Treble', 'Level'], ps: 'oficial', nota: 'ênfase nos graves' },
        { nome: 'Boost ED', params: ['Gain', 'Grit', 'Level'], ps: 'oficial' },
        { nome: 'Compress', params: ['Sustain', 'Attack', 'Level', 'Blend'], ps: 'tela', padrao: 'exemplo na tela: Sustain 27 · Attack 56 · Level 55 · Blend 100', nota: 'O PDF antigo chamava Level de "Wet Level"; a tela da V076 mostra Level.' },
        { nome: 'Compress Pro', params: ['Ratio', 'Gain', 'Knee', 'Thd', 'Attack', 'Level', 'Blend'], ps: 'duvida', nota: 'PDF: "Wet Level". Pelo Compress, a tela deve mostrar "Level". Confirmar.' },
        { nome: 'F Compress', params: ['Ratio', 'Gain', 'Knee', 'Thd', 'Attack', 'Tone', 'Level', 'Blend'], ps: 'duvida', nota: 'PDF: "Wet Level". Confirmar o nome na tela.' },
        { nome: 'Pitch', params: ['High Pitch', 'Low Pitch', 'High Level', 'Low Level', 'Dry Level'], ps: 'oficial', nota: 'harmonizador de 2 vozes' },
        { nome: 'Octave', params: ['High Level', 'Low Level', 'Dry Level'], ps: 'oficial' },
        { nome: 'Ring', params: ['Freq', 'Mix'], ps: 'oficial' },
        { nome: 'Pitch shifter', params: ['Semi'], ps: 'oficial', faixas: { Semi: '−24 a +24 semitons' }, nota: 'V067. Para transpor (ex.: Drop D → Drop B = Semi −3).' },
        { nome: 'Whammy', params: ['Mode', 'Mix'], ps: 'oficial', nota: 'V071. Mode Oct1 / Oct2 / MBody; Mix só aparece em MBody (nota V076). Posição do pedal via Pedal 1 B.' },
      ],
    },
    {
      id: 'GATE', status: 'tela',
      nota: 'São 8 modelos. NÃO existe "AI Ms Gate Gen2" (não aparece no app, no editor nem nas notas oficiais). Detect (V075): Input ou PreGate.',
      modelos: [
        { nome: 'AI Gate', params: ['Gate', 'Bias', 'Detect'], ps: 'tela', padrao: 'Gate 50 · Bias 0 · Detect Input' },
        { nome: 'Soft Gate', params: ['Thd', 'Detect'], ps: 'oficial' },
        { nome: 'Hard Gate', params: ['Thd', 'Detect'], ps: 'oficial' },
        { nome: 'Pro Gate', params: ['Att', 'Rel', 'Thd', 'Kw', 'Ratio', 'Detect'], ps: 'oficial', nota: 'V075 mudou a faixa dos tempos (Att/Rel).' },
        { nome: 'Compress', params: ['Sustain', 'Attack', 'Level', 'Blend'], ps: 'tela', nota: 'igual ao Compress do FX' },
        { nome: 'Compress Pro', params: ['Ratio', 'Gain', 'Knee', 'Thd', 'Attack', 'Level', 'Blend'], ps: 'duvida', nota: 'igual ao do FX' },
        { nome: 'F Compress', params: ['Ratio', 'Gain', 'Knee', 'Thd', 'Attack', 'Tone', 'Level', 'Blend'], ps: 'duvida', nota: 'igual ao do FX' },
        { nome: 'AI Ms Gate', params: ['Gate', 'Bias', 'Detect'], ps: 'oficial', nota: 'V060; nas notas aparece também como "AI Gate MS".' },
      ],
    },
    {
      id: 'DS', status: 'tela',
      nota: 'Na lista, os 12 MW vêm PRIMEIRO (sem número), depois as 40 capturas numeradas 1–40. Total 52. Capturas importadas pelo editor aparecem como item extra ("PC DS").',
      grupos: [
        {
          titulo: 'White-box MW (12, V073)', tipo: 'MW',
          modelos: [
            { nome: 'MW-808', base: 'Ibanez TS808', params: ['Gain', 'Tone', 'Level'], ps: 'oficial', padrao: 'Gain 0 · Tone 50 · Level 100' },
            { nome: 'MW-GOLD', base: 'Klon Centaur', params: ['Gain', 'Tone', 'Level'], ps: 'oficial', padrao: 'Gain 50 · Tone 50 · Level 70' },
            { nome: 'MW-OCD', base: 'Fulltone OCD', params: ['Gain', 'Tone', 'Type', 'Mode', 'Level'], ps: 'oficial', padrao: 'Gain 50 · Tone 50 · Type LP (LP/HP) · Mode 1 (1–2) · Level 70' },
            { nome: 'MW-SD1', base: 'BOSS SD-1', params: ['Gain', 'Tone', 'Level'], ps: 'oficial', padrao: 'Gain 50 · Tone 50 · Level 70' },
            { nome: 'MW-DS1', base: 'BOSS DS-1', params: ['Gain', 'Tone', 'Level'], ps: 'oficial', padrao: 'Gain 70 · Tone 50 · Level 50' },
            { nome: 'MW-RAT', base: 'ProCo RAT', params: ['Gain', 'Filter', 'Level'], ps: 'oficial', padrao: 'Gain 50 · Filter 40 · Level 60' },
            { nome: 'MW-XEP', base: 'Xotic EP Booster', params: ['Gain', 'Boost', 'Bright'], ps: 'oficial', padrao: 'Gain 50 · Boost OFF · Bright OFF' },
            { nome: 'MW-FACE', base: 'Arbiter Fuzz Face', params: ['Fuzz', 'Level'], ps: 'oficial', padrao: 'Fuzz 90 · Level 50' },
            { nome: 'MW-HRZ', base: 'Horizon Precision Drive', params: ['Gain', 'Attack', 'Bright', 'Gate', 'Gate Mode', 'Level'], ps: 'oficial', padrao: 'Gain 20 · Attack 3 (1–6) · Bright 50 · Gate 0 · Gate Mode 1 (1–2) · Level 100' },
            { nome: 'MW-EQP', base: 'EarthQuaker Plumes', params: ['Gain', 'Tone', 'Level', 'Mode'], ps: 'oficial', padrao: 'Gain 0 · Tone 50 · Level 100 · Mode 1 (1–3)' },
            { nome: 'MW-MUFF', base: 'EHX Big Muff Pi', params: ['Sustain', 'Tone', 'Level'], ps: 'oficial', padrao: 'Sustain 80 · Tone 50 · Level 50' },
            { nome: 'MW-B7000', base: 'Darkglass B7K (baixo)', params: ['Gain', 'Level', 'Blend', 'Grunt', 'Attack', 'Master', 'Bass', 'LoMid Freq', 'LoMid', 'HiMid Freq', 'HiMid', 'Treble'], ps: 'oficial' },
          ],
        },
        { titulo: 'Capturas AM4 (40)', tipo: 'captura', fonteNomes: 'DS', params: DS_PARAMS_CAPTURA, ps: 'aparelho',
          padrao: 'neutro: Bass/Middle/Treble 50 · Reso 0 · Pres 50 · Bright 100', nota: 'Capturas NÃO têm Tone. Equivalente do Tone = Treble (e Bright).' },
      ],
    },
    {
      id: 'AMP', status: 'tela', fonteNomes: 'AMP', params: DS_PARAMS_CAPTURA, ps: 'aparelho',
      nota: '120 capturas: 1–100 guitarra, 101–120 baixo (_BS). Neutro: Reso 0 (padrão desde V075) · Pres 50 · Bright 100. Capturas importadas aparecem como "PC AMP".',
    },
    {
      id: 'CAB', status: 'tela', fonteNomes: 'CAB', params: ['Level', 'Low Cut', 'High Cut'], ps: 'tela',
      faixas: { 'Low Cut': 'em Hz (tela: 20)', 'High Cut': 'em Hz (tela: 11.7K)' },
      nota: '100 IRs: 1–80 guitarra, 81–100 baixo. O app NÃO mostra IR Mix. Exemplo na tela: Level 68 · Low Cut 20 · High Cut 11.7K.',
    },
    {
      id: 'EQ', status: 'tela',
      modelos: [
        { nome: 'Guitar EQ 6', params: ['100Hz', '200Hz', '400Hz', '800Hz', '1.6kHz', '3.2kHz'], ps: 'oficial', faixas: { todos: 'dB, 0.0 = neutro' }, nota: 'A tela mostra "100Hz" com valor 0.0 (dB).' },
        { nome: 'Bass EQ 7', params: ['50Hz', '120Hz', '400Hz', '500Hz', '800Hz', '4.5kHz', '10kHz'], ps: 'duvida', nota: 'Bandas do PDF; 400 e 500 Hz juntas é estranho. Conferir na tela.' },
        { nome: 'Normal EQ 10', params: ['31.25Hz', '62.5Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'], ps: 'oficial' },
      ],
    },
    {
      id: 'MOD', status: 'tela',
      nota: 'Quase todos têm Sync (velocidade pelo BPM). Speed aparece com casa decimal (tela: 1.0).',
      modelos: [
        { nome: 'Chorus', params: ['Speed', 'Depth', 'Mix', 'Sync'], ps: 'tela', padrao: 'Speed 1.0 · Depth 50 · Mix 50 · Sync off' },
        { nome: 'Tri Chorus', params: ['Speed', 'Depth', 'Mix'], ps: 'oficial' },
        { nome: 'Flanger', params: ['Speed', 'Depth', 'Fb', 'Mix'], ps: 'oficial' },
        { nome: 'Tri Flanger', params: ['Speed', 'Depth', 'Fb', 'Mix'], ps: 'oficial' },
        { nome: 'Tremolo', params: ['Speed', 'Depth', 'Level'], ps: 'oficial' },
        { nome: 'Tri Tremolo', params: ['Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Opto Tremolo', params: ['Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Phaser', params: ['Speed', 'MidCut', 'Reso', 'Fb'], ps: 'oficial' },
        { nome: 'Vibrato', params: ['Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Tri Vibrato', params: ['Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Opto Vibrato', params: ['Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Univibe', params: ['Speed', 'Depth', 'Mix'], ps: 'oficial' },
        { nome: 'Tri Univibe', params: ['Speed', 'Depth', 'Mix'], ps: 'oficial' },
        { nome: 'Autofilter', params: ['Speed', 'Min', 'Max', 'Mix', 'Fb'], ps: 'oficial' },
        { nome: 'Phaser Stereo', params: ['Speed', 'Stage', 'Regen', 'Mix'], ps: 'oficial' },
        { nome: 'Flanger Stereo', params: ['Speed', 'Depth', 'Regen', 'Mix', 'Jet'], ps: 'oficial' },
        { nome: 'Vibe Stereo', params: ['Speed', 'Regen', 'Mix'], ps: 'oficial' },
        { nome: 'Chorus Stereo', params: ['Speed', 'Depth', 'Mode', 'Mix'], ps: 'oficial' },
        { nome: 'Tremolo Stereo', params: ['Speed', 'Depth', 'Mode'], ps: 'oficial' },
        { nome: 'Vibrato Stereo', params: ['Speed', 'Depth', 'Bits', 'Mix'], ps: 'oficial' },
      ],
    },
    {
      id: 'REV', status: 'tela',
      nota: '18 modelos = 9 mono + 9 "stereo" (escrito em minúsculas no app). High Pass e Low Pass aparecem como número 0–100 (tela: 60 e 65), NÃO em Hz. O Tail NÃO é do preset: fica em Glob → TAIL. Time com Sync On (tela, 08/12/2026), nesta ordem: 1/4, 1/8D, 1/4T, 1/8, 1/16D, 1/8T, 1/16, 1/32D (não existem 1/2 nem 1/4D). Com Sync Off, o Time aparece em segundos, de 0,000 a 2,000.',
      modelosBase: [
        { nome: 'Room', extras: ['Mod Depth'], ps: 'tela', nota: 'conferido na tela em 08/12/2026 (preset 040 importado): Decay 20 · Mix 6 · High Pass 80 · Low Pass 80 · Mod Depth 40' },
        { nome: 'Hall', extras: [], ps: 'tela' },
        { nome: 'Plate', extras: [], ps: 'oficial' },
        { nome: 'Spring', extras: ['Combs'], ps: 'oficial' },
        { nome: 'Shimmer', extras: ['Tone', 'Pitch'], ps: 'oficial' },
        { nome: 'Bloom', extras: ['Tone', 'Lend', 'Length'], ps: 'oficial' },
        { nome: 'Cloud', extras: ['Diff'], ps: 'oficial' },
        { nome: 'Lofi', extras: ['Sample Rate', 'Noise Level'], ps: 'oficial', nota: 'no editor do PC: "Sample" e "Noise"' },
        { nome: 'Swell', extras: ['RiseTime'], ps: 'oficial', nota: 'no editor do PC: "RiseT"' },
      ],
      sufixoStereo: ' stereo',
      paramsComuns: ['Decay', 'Mix', 'High Pass', 'Low Pass'],
      paramsComunsStatus: 'tela',
      paramsComunsNota: 'Hall stereo na tela: Decay 40 · Mix 12 · High Pass 60 · Low Pass 65 · (há mais um knob abaixo, não visível no print). O PDF cita ainda Mod Depth.',
    },
    {
      id: 'DLY', status: 'tela',
      nota: '27 modelos = 13 mono + PingPong Stereo + 13 "Stereo" (com S maiúsculo). O 7º é "Tremolo" (o PDF escrevia "Termolo"). O Tail NÃO é do preset: fica em Glob → TAIL.',
      modelosBase: [
        { nome: 'Clean', extras: [], ps: 'tela' },
        { nome: 'Modern', extras: ['Mod'], ps: 'oficial' },
        { nome: 'Echo', extras: [], ps: 'oficial' },
        { nome: 'Analog', extras: [], ps: 'oficial' },
        { nome: 'Duck', extras: ['Release', 'Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Dtype', extras: ['Grit', 'Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Tremolo', extras: ['Pattern', 'Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Filter', extras: ['Filter', 'Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Dual', extras: ['T-Mode', 'Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Lofi', extras: ['Grit', 'Speed', 'Depth'], ps: 'oficial' },
        { nome: 'Pattern', extras: ['Pattern', 'Speed', 'Depth'], ps: 'oficial', nota: 'V076 corrigiu travamento do Pattern mono' },
        { nome: 'Ice', extras: ['Pitch', 'Mod'], ps: 'oficial' },
        { nome: 'Reverse', extras: ['Phaser'], ps: 'oficial' },
      ],
      pingPong: 'PingPong Stereo',
      sufixoStereo: ' Stereo',
      paramsComuns: ['Time', 'Fb', 'Mix', 'Sync'],
      paramsComunsStatus: 'tela',
      paramsComunsNota: 'Clean na tela: Time 1/4 (com Sync ligado, Time vira figura musical) · Fb 32 · Mix 4 · Sync on.',
    },
    {
      id: 'VOL', status: 'tela',
      modelos: [{ nome: 'VOL', params: ['VOL'], ps: 'tela', padrao: 'VOL 100', nota: 'normalmente ligado ao Pedal 1 A' }],
    },
  ],

  global: {
    status: 'tela',
    secoes: [
      { titulo: 'Glob → PEDAL-1', itens: ['A/B Convert: OFF / ON', 'Sync: OFF / ON', 'Pedal State: A / B'] },
      { titulo: 'Glob → PEDAL-2', itens: ['Pedal State: A / B'] },
      { titulo: 'Glob → TAIL (global, vale para todos os presets)', itens: ['Delay: OFF / Auto / Force', 'Reverb: OFF / Auto / Force'] },
      { titulo: 'Glob → OTHER', itens: ['RCH: Nor / Dry / NoCAB', 'USB Audio: NOR / NO / RESAMPLE / DRY', 'BT&USB VOL: 0–100', 'USB REC VOL: 0–100', 'P1 Toe Switch: None / Resume / Disable', 'P2 Toe Switch: None / Resume / Disable'] },
      { titulo: 'EQ global (aba EQ)', itens: ['EQ liga/desliga', 'LC (low cut): OFF ou frequência', 'HC (high cut): OFF ou frequência', '4 bandas paramétricas P1–P4: Freq (padrão 100 / 750 / 1.6k / 4.0k) · Q (padrão 0.7) · Gain (dB, ±20)', 'Share EQ / Import EQ'] },
      { titulo: 'Looper', itens: ['Rec Vol 0–100', 'Play Vol 0–100', 'Auto Rec: OFF / ONCE / HOLD', 'Auto Gate (número)', 'POS: HEAD / TAIL', 'Drum Sync: OFF / ON-1 / ON-2'] },
      { titulo: 'Drum', itens: ['Play Drum', 'VOL 0–100', 'Drum BPM (TAP)', 'Bpm Sync: off / on'] },
    ],
  },
};
