// Aba Medir: conexão, calibração, guitarra, re-amp dos presets e resultados. Tudo guiado; o app comanda a pedaleira por MIDI.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, CircleX, LoaderCircle, Mic, Square, RotateCcw, Play, Pause, Plug, TriangleAlert } from 'lucide-react';
import { useDados } from '../dados';
import { Medidor } from '../componentes/Medidor';
import { useConfirmar } from '../componentes/Pecas';
import { DiagramaAcorde } from '../componentes/DiagramaAcorde';
import { Motor, acharDispositivos, type Diagnostico } from '../medir/audio';
import { Midi, NOME_MODO } from '../medir/midi';
import { PARTES } from '../medir/roteiro';
import {
  Cancelado, avaliarNivel, calibrar, cortarInicio, garantirModo, garantirRecVol, gravarQuandoTocar, medirB, medirInclinacao, medirPreset, medirT,
  perfilDoDi, picoProvavel, prepararReamp, sugerirRecVol, testarModos, trechoInclinacao, type Ctx, type ResultadoB, type TesteModos, type TesteNivel,
} from '../medir/passos';
import { registro } from '../medir/registro';
import { MODOS_USB, lerEscala, valorCC, type ModoUsb } from '../../shared/midi-mapa';
import { carimbo, estadoMedicao, guardar, lerAudio, lerSessao, prepararSistema, type EstadoMedicao } from '../medir/servidor';
import { audio, canalForte, diCurto, fatiar, ganhar, juntar, wavFloat32, wavPcm16, FAIXA_LISTA, NOMES_FAIXAS, type Audio } from '../../shared/analise-audio';
import {
  MAX_POR_RODADA, SLOT_CALIBRA, analisar, capacidadesVazias, foraDaCurva, lerTela, problemaNaCurva, lufsComFolga, lufsDaMedida, relatorio,
  type Calibracao, type CapacidadesMidi, type Linha, type MedidaPreset, type PerfilGuitarra, type Sessao,
} from '../../shared/medicao';
import { pad3 } from '../../shared/formato';

type Aba = 'conexao' | 'calibracao' | 'guitarra' | 'presets' | 'resultados';
const ABAS: [Aba, string][] = [['conexao', '1. Conexão'], ['calibracao', '2. Calibração'], ['guitarra', '3. Sua guitarra'], ['presets', '4. Medir presets'], ['resultados', '5. Resultados']];
const ALVO_DI: [number, number] = [-12, -4];
const f1 = (x: number | null | undefined, sinal = false) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : (sinal && x >= 0 ? '+' : '') + x.toFixed(1));

interface InfoConexao { prep: { sistema: string; feito: string[]; avisos: string[] }; entrada?: string; saida?: string; midi?: string; erroMidi?: string; diag: Diagnostico }

function Ok({ sim, children }: { sim: boolean | null; children: ReactNode }) {
  return (
    <li className={'chk ' + (sim === null ? 'pend' : sim ? 'bom' : 'ruim')}>
      {sim === null ? <span className="chk-i" aria-hidden="true">·</span> : sim ? <CircleCheck size={18} aria-label="ok" /> : <CircleX size={18} aria-label="problema" />}
      <span>{children}</span>
    </li>
  );
}

function faixaSlots(txt: string): number[] {
  const out: number[] = [];
  for (const parte of txt.split(',')) {
    const m = parte.trim().match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) for (let i = +m[1]; i <= +m[2]; i++) out.push(i);
    else if (/^\d+$/.test(parte.trim())) out.push(+parte.trim());
  }
  return [...new Set(out)].filter((s) => s >= 1 && s <= 160 && s !== SLOT_CALIBRA).sort((a, b) => a - b);
}

/** O que a etapa 1 já descobriu. O teste mudou em 11/12/2026: as respostas antigas (mk300-pc-*) não são reaproveitadas. */
function capInicial(): CapacidadesMidi {
  try {
    const j = JSON.parse(localStorage.getItem('mk300-cap') || 'null');
    if (j && typeof j === 'object') return { ...capacidadesVazias(), ...j };
  } catch { /* sem cópia no navegador */ }
  return capacidadesVazias();
}
const comandosOk = (c: CapacidadesMidi) => c.desloc !== null && c.banco !== null && c.escala !== null && c.usbAudio !== null;

/** Campo "que número aparece na tela?". */
function NumeroTela({ rotulo, max = 160, onNumero }: { rotulo: string; max?: number; onNumero: (n: number) => void }) {
  const [v, setV] = useState('');
  return (
    <form className="acoes" onSubmit={(e) => { e.preventDefault(); const n = Math.round(Number(v)); if (Number.isFinite(n) && n >= 0 && n <= max && v !== '') { onNumero(n); setV(''); } }}>
      <label className="campo">
        <span>{rotulo}</span>
        <input type="number" inputMode="numeric" min={0} max={max} name="numero-tela" value={v} onChange={(e) => setV(e.target.value)} />
      </label>
      <button className="btn" type="submit" disabled={v === ''}>Confirmar</button>
    </form>
  );
}

export function Medir() {
  const { arq, recarregar } = useDados();
  const [motor, setMotor] = useState<Motor | null>(null);
  const [midi, setMidi] = useState<Midi | null>(null);
  const [srv, setSrv] = useState<EstadoMedicao | null>(null);
  const [aba, setAba] = useState<Aba>('conexao');
  const [trabalho, setTrabalho] = useState<{ txt: string; f: number } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [avisosCal, setAvisosCal] = useState<string[]>([]);
  const [conexao, setConexao] = useState<InfoConexao | null>(null);
  const [cap, setCap] = useState<CapacidadesMidi>(capInicial);
  const [confirmar, dialogo] = useConfirmar();
  const [di, setDi] = useState<{ nome: string; audio: Audio } | null>(null);
  const [, redesenhar] = useState(0);
  const cancelar = useRef(false);
  const motorRef = useRef<Motor | null>(null);
  const midiRef = useRef<Midi | null>(null);
  const capCarregada = useRef(false);
  const desloc = cap.desloc;

  const recarregarSrv = useCallback(() => estadoMedicao().then(setSrv).catch((e) => setErro(e.message)), []);
  useEffect(() => { recarregarSrv(); }, [recarregarSrv]);
  // diário: uma sessão nova por visita à aba; erros soltos do navegador também entram
  useEffect(() => {
    registro.novaSessao();
    const erroSolto = (e: ErrorEvent) => registro.erro('erro no navegador', e.error ?? e.message);
    const promessa = (e: PromiseRejectionEvent) => registro.erro('promessa sem tratamento', e.reason);
    window.addEventListener('error', erroSolto);
    window.addEventListener('unhandledrejection', promessa);
    return () => { window.removeEventListener('error', erroSolto); window.removeEventListener('unhandledrejection', promessa); };
  }, []);
  useEffect(() => () => {
    // ao sair da aba: para o que estiver rodando, pedaleira de volta ao normal e áudio fechado
    cancelar.current = true;
    registro.evento('app', 'Saiu da aba Medir');
    const m = midiRef.current;
    if (m) { m.usbAudio('nor', 0).then(() => m.usbRecVol(50, 0)).catch(() => {}); }
    motorRef.current?.fechar().catch(() => {});
    registro.salvar();
  }, []);
  useEffect(() => { if (erro) registro.evento('mensagem', 'Erro na tela: ' + erro); }, [erro]);
  useEffect(() => { if (trabalho?.txt) registro.evento('mensagem', 'Trabalhando: ' + trabalho.txt); }, [trabalho?.txt]);
  // o que o teste dos comandos descobriu: o arquivo do servidor vale mais que o navegador
  useEffect(() => {
    if (!srv || capCarregada.current) return;
    capCarregada.current = true;
    if (srv.pedaleira && srv.pedaleira.data >= (cap.data || '')) setCap(srv.pedaleira);
  }, [srv, cap.data]);
  const mudarCap = useCallback((parcial: Partial<CapacidadesMidi>) => {
    setCap((c) => {
      const novo = { ...c, ...parcial, data: new Date().toISOString() };
      localStorage.setItem('mk300-cap', JSON.stringify(novo));
      guardar('pedaleira-midi.json', novo).catch((e) => registro.erro('guardar pedaleira-midi.json', e));
      registro.evento('teste', 'Teste dos comandos: ' + JSON.stringify(parcial));
      return novo;
    });
  }, []);
  // o Midi segue o que a etapa 1 descobriu; com o banco ignorado, ele pede o 160 à mão quando precisar
  useEffect(() => {
    if (!midi) return;
    midi.pausaBanco = cap.pausaBanco;
    midi.bancoFunciona = cap.banco === null ? null : cap.banco === 'sim';
    midi.escala = cap.escala ?? 'escala';
    midi.aoPedirMao = async (slot) => {
      registro.evento('mensagem', `Pedido à mão: escolher o preset ${slot}`);
      const ok = await confirmar({
        titulo: `Escolha o ${slot} na pedaleira`,
        texto: <p>A pedaleira não aceita abrir os presets 129–160 pelo MIDI. Escolha o <b>{slot}</b> nela (knob ou footswitches) e clique em <b>Está no {slot}</b>. Não toque nas cordas.</p>,
        sim: `Está no ${slot}`, nao: 'Parar',
      });
      registro.evento('usuario', ok ? `Escolheu o ${slot} à mão` : 'Parou no pedido do preset');
      if (!ok) throw new Cancelado();
    };
  }, [midi, cap.banco, cap.pausaBanco, cap.escala, confirmar]);

  const cal = srv?.calibracao ?? null;
  const perfil = srv?.perfil ?? null;
  const conectado = !!motor && !!midi;

  const pedirMao = async (titulo: string, texto: string, sim = 'Pronto') => {
    const ok = await confirmar({ titulo, texto: <p>{texto}</p>, sim, nao: 'Parar' });
    if (!ok) { registro.evento('usuario', `Parou no pedido: ${titulo}`); throw new Cancelado(); }
  };
  const ctx = (extra?: Partial<Ctx>): Ctx => ({
    motor: motor!, midi: midi!, desloc: desloc ?? 0, cap, pedirMao, cancelar: () => cancelar.current,
    progresso: (f, txt) => setTrabalho((t) => ({ txt: txt ?? t?.txt ?? '', f })), ...extra,
  });

  async function rodar(txt: string, fn: () => Promise<void>) {
    setErro(null); cancelar.current = false; setTrabalho({ txt, f: 0 });
    const t0 = performance.now();
    registro.evento('passo', 'Começou: ' + txt);
    try {
      await fn();
      registro.evento('passo', `Terminou: ${txt} (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (e) {
      if (e instanceof Cancelado) registro.evento('passo', `Parado: ${txt}`);
      else { registro.erro(txt, e); setErro((e as Error).message); }
    } finally { setTrabalho(null); redesenhar((x) => x + 1); registro.salvar(); }
  }

  const conectar = () => rodar('Conectando à MK300', async () => {
    const prep = await prepararSistema().catch((e) => ({ sistema: '?', feito: [] as string[], avisos: [(e as Error).message] }));
    const m = await Motor.abrir();
    const d = await acharDispositivos();
    let mi: Midi | null = null, erroMidi: string | undefined;
    try { mi = await Midi.abrir(); } catch (e) { erroMidi = (e as Error).message; }
    motorRef.current = m; midiRef.current = mi;
    setMotor(m); setMidi(mi);
    registro.evento('app', 'Conectado', { sistema: prep, entrada: d.entrada?.label, saida: d.saida?.label, midi: mi?.nome ?? null, erroMidi: erroMidi ?? null, cap });
    if (erroMidi) registro.evento('erro', 'MIDI: ' + erroMidi);
    setConexao({ prep, entrada: d.entrada?.label, saida: d.saida?.label, midi: mi?.nome, erroMidi, diag: m.diag });
  });

  const normal = () => rodar('Voltando a pedaleira ao normal', async () => { await garantirModo(ctx(), 'nor'); await garantirRecVol(ctx(), 50); });

  const passosOk: Record<Aba, boolean> = {
    conexao: conectado && comandosOk(cap),
    calibracao: !!cal?.escalaCC,
    guitarra: !!perfil,
    presets: !!srv?.sessoes.some((s) => s.medidas),
    resultados: false,
  };

  return (
    <div className="pagina medir" onClickCapture={(e) => {
      const b = (e.target as HTMLElement).closest('button, a, summary');
      if (b) registro.evento('usuario', 'Clicou: ' + ((b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 80) || b.tagName));
    }}>
      <header className="cabeca">
        <div>
          <h1>Medir</h1>
          <p>O app comanda a pedaleira pelo cabo USB (MIDI): troca o preset, o modo do USB Audio e o volume de gravação sozinho. Você só toca quando ele pedir. O resultado não depende do fone nem do dia.</p>
        </div>
      </header>

      <div className="medir-barra">
        <Medidor motor={motor} alvo={aba === 'guitarra' ? ALVO_DI : undefined} />
        <div className="medir-estado">
          {conectado ? <>
            <span className="pilula">USB Audio: <b>{midi.modo ? NOME_MODO[midi.modo] : '?'}</b></span>
            <span className="pilula">Rec Vol: <b>{midi.recVol ?? '?'}</b></span>
            <button className="btn pequeno" onClick={normal} disabled={!!trabalho}>Voltar ao normal</button>
          </> : <button className="btn primario" onClick={conectar} disabled={!!trabalho}><Plug size={18} aria-hidden="true" /> Conectar à MK300</button>}
        </div>
      </div>

      {trabalho && (
        <div className="medir-trabalho" role="status">
          <LoaderCircle className="gira" size={18} aria-hidden="true" />
          <span>{trabalho.txt}</span>
          <div className="medidor"><span style={{ width: Math.round(Math.min(1, trabalho.f) * 100) + '%' }} /></div>
          <button className="btn pequeno" onClick={() => { cancelar.current = true; }}>Parar</button>
        </div>
      )}
      {dialogo}
      {erro && <div className="callout atencao" role="alert"><p><TriangleAlert size={16} aria-hidden="true" /> {erro}</p></div>}

      <nav className="medir-abas" aria-label="Etapas">
        {ABAS.map(([id, nome]) => (
          <button key={id} aria-pressed={aba === id} onClick={() => setAba(id)} disabled={!!trabalho}>
            {passosOk[id] && <CircleCheck size={15} aria-label="feito" />} {nome}
          </button>
        ))}
      </nav>

      {aba === 'conexao' && (
        <section className="medir-secao">
          {!conectado && (
            <div className="callout nota">
              <p>Antes: MK-300 ligada no PC pelo cabo USB. Feche músicas e vídeos no PC: durante a medição o som do PC vai para a pedaleira.</p>
              <p>O navegador vai pedir para usar o <b>microfone</b> (é a entrada USB da pedaleira) e os <b>dispositivos MIDI</b>: permita os dois.</p>
            </div>
          )}
          {conexao && (
            <ul className="checklist">
              <Ok sim={!!conexao.entrada}>Entrada de áudio: {conexao.entrada ?? 'MK300 não encontrada'}</Ok>
              <Ok sim={conexao.diag.saidaMk300}>Saída de áudio: {conexao.diag.saidaMk300 ? conexao.saida : 'não consegui mandar o som para a MK300 (o navegador não tem setSinkId?)'}</Ok>
              <Ok sim={!!conexao.midi}>MIDI: {conexao.midi ?? conexao.erroMidi}</Ok>
              <Ok sim={conexao.diag.taxa === 44100 && !conexao.diag.ec && !conexao.diag.ns && !conexao.diag.agc}>
                Áudio cru: {conexao.diag.taxa} Hz · {conexao.diag.canais} canais{(conexao.diag.ec || conexao.diag.ns || conexao.diag.agc) && ' · ⚠ o navegador ligou um filtro de voz'}
              </Ok>
              <Ok sim={!conexao.prep.avisos.length}>Volumes do sistema: {conexao.prep.feito.join(' · ') || '—'} {conexao.prep.avisos.join(' ')}</Ok>
            </ul>
          )}

          {conectado && midi && (
            <TesteComandos midi={midi} cap={cap} mudarCap={mudarCap} rodar={rodar} ctx={ctx} trabalho={!!trabalho} setErro={setErro} />
          )}
          {passosOk.conexao && <p className="bom-txt">Tudo certo. Próximo: <button className="link" onClick={() => setAba('calibracao')}>2. Calibração</button>.</p>}
        </section>
      )}

      {aba === 'calibracao' && (
        <section className="medir-secao">
          <div className="passo-card">
            <h2>Calibração (1 min, não toque)</h2>
            <p>No CALIBRA em Resample, o app mede quanto o som do PC chega na pedaleira e volta, e quanto cada valor do <b>USB Rec Vol</b> e do <b>BT&USB VOL</b> muda de verdade (em dB). É o que faltou ontem.</p>
            <button className="btn primario" disabled={!conectado || !passosOk.conexao || !!trabalho} onClick={() => rodar('Calibrando', async () => {
              const r = await calibrar(ctx(), cap.retorno?.resample?.atrasoMs ?? 0);
              const novo: Calibracao = { ...r.cal, pcDeslocamento: desloc ?? 0, passoPresetVol: cal?.passoPresetVol, curvaPresetVol: cal?.curvaPresetVol, curvaAmpLevel: cal?.curvaAmpLevel };
              await guardar('calibracao.json', novo);
              await garantirModo(ctx(), 'nor', 0);
              await recarregarSrv();
              setAvisosCal(r.avisos);
              for (const a of r.avisos) registro.evento('mensagem', 'Aviso da calibração: ' + a);
            })}>Calibrar</button>
            {avisosCal.length > 0 && <div className="callout nota">{avisosCal.map((a) => <p key={a}>{a}</p>)}</div>}
            {(!conectado || !passosOk.conexao) && <p className="muted">Antes, conecte e faça o teste dos comandos (etapa 1).</p>}
            {cal && !cal.escalaCC && <p className="aviso-txt">Esta calibração é de antes da correção dos comandos MIDI (11/12/2026): o Rec Vol e o modo podem não ter mudado de verdade. Faça de novo.</p>}
          </div>
          {cal && <ResumoCalibracao cal={cal} />}
        </section>
      )}

      {aba === 'guitarra' && (
        <Guitarra conectado={conectado && passosOk.conexao} motor={motor} midi={midi} cal={cal} perfil={perfil} trabalho={!!trabalho}
          rodar={rodar} ctx={ctx} di={di} setDi={setDi} aoSalvar={recarregarSrv} />
      )}

      {aba === 'presets' && (
        <MedirPresets conectado={conectado && passosOk.conexao} cal={cal} perfil={perfil} srv={srv} di={di} setDi={setDi}
          trabalho={!!trabalho} rodar={rodar} ctx={ctx} aoSalvar={recarregarSrv} />
      )}

      {aba === 'resultados' && <Resultados srv={srv} cal={cal} perfil={perfil} presets={arq?.presets ?? []} recarregar={recarregar} />}

      <PainelDiagnostico />
    </div>
  );
}

// ------------------------------------------------------------------ calibração
function ResumoCalibracao({ cal }: { cal: Calibracao }) {
  const rv = Object.entries(cal.curvaRecVol).sort((a, b) => +a[0] - +b[0]);
  return (
    <div className="passo-card">
      <h3>Resultado ({new Date(cal.data).toLocaleString('pt-BR')})</h3>
      <ul className="checklist">
        <Ok sim={null}>O som do PC entra no CALIBRA e volta com <b>{f1(cal.T, true)} dB</b> (Rec Vol 50). {cal.T < -20 ? 'Bem mais baixo que o PC manda: a pedaleira recebe o som da USB atenuado.' : ''}</Ok>
        <Ok sim={null}>Atraso da ida e volta: {Math.round(cal.latenciaMs)} ms.</Ok>
        {cal.passoPresetVol && <Ok sim={null}>Preset Vol: {cal.passoPresetVol.toFixed(3)} dB por passo.</Ok>}
      </ul>
      <div className="tabela-rolar"><table className="tabela-medir">
        <caption>USB Rec Vol → dB (em relação ao 50)</caption>
        <thead><tr>{rv.map(([v]) => <th key={v} scope="col">{v}</th>)}</tr></thead>
        <tbody><tr>{rv.map(([v, d]) => <td key={v}>{f1(d, true)}</td>)}</tr></tbody>
      </table></div>
      {cal.curvaBtUsb && (
        <div className="tabela-rolar"><table className="tabela-medir">
          <caption>BT&USB VOL → dB (em relação ao 100)</caption>
          <thead><tr>{Object.keys(cal.curvaBtUsb).sort((a, b) => +b - +a).map((v) => <th key={v} scope="col">{v}</th>)}</tr></thead>
          <tbody><tr>{Object.entries(cal.curvaBtUsb).sort((a, b) => +b[0] - +a[0]).map(([v, d]) => <td key={v}>{f1(d, true)}</td>)}</tr></tbody>
        </table></div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ guitarra
interface PropsGuitarra {
  conectado: boolean; motor: Motor | null; midi: Midi | null; cal: Calibracao | null; perfil: PerfilGuitarra | null; trabalho: boolean;
  rodar: (t: string, f: () => Promise<void>) => Promise<void>; ctx: (e?: Partial<Ctx>) => Ctx;
  di: { nome: string; audio: Audio } | null; setDi: (d: { nome: string; audio: Audio }) => void; aoSalvar: () => Promise<void>;
}

function Guitarra({ conectado, motor, midi, cal, perfil, trabalho, rodar, ctx, di, setDi, aoSalvar }: PropsGuitarra) {
  const [recVol, setRecVol] = useState(perfil?.recVolDi ?? 75);
  const [teste, setTeste] = useState<TesteNivel | null>(null);
  const [ajuste, setAjuste] = useState<{ de: number; para: number } | null>(null);
  const [partes, setPartes] = useState<(Audio | null)[]>(PARTES.map(() => null));
  const [gravando, setGravando] = useState<number | null>(null);
  const [seg, setSeg] = useState(0);
  const [b, setB] = useState<ResultadoB | null>(null);
  const desloc = ctx().desloc;

  useEffect(() => {
    if (gravando === null || !motor) return;
    const t = setInterval(() => setSeg(motor.segundos), 250);
    return () => clearInterval(t);
  }, [gravando, motor]);

  const prepararDry = async () => {
    await garantirModo(ctx(), 'dry');
    if (midi!.recVol !== recVol) await garantirRecVol(ctx(), recVol);
  };
  const mudarRecVol = (v: number) => {
    const n = Math.max(0, Math.min(100, v));
    setRecVol(n); setTeste(null); setAjuste(null);
    registro.evento('usuario', `Rec Vol da gravação seca → ${n}`);
    // com o Rec Vol "à mão", o app pede na hora de gravar
    if (midi && ctx().cap?.recVol !== 'nao') midi.usbRecVol(n, 0).catch((e) => registro.erro('mudar o Rec Vol', e));
  };

  const testar = () => rodar('Teste de nível: toque forte (acordes e power chords)', async () => {
    await midi!.preset(9, desloc, 600);
    await prepararDry();
    const a = await gravarQuandoTocar(ctx(), 5);
    const t = avaliarNivel(a);
    registro.audio(`teste de nivel rec vol ${recVol}`, a, { teste: t });
    setTeste(t); setAjuste(null);
    // fora da faixa: o app já muda o Rec Vol para o valor calculado (a pessoa só testa de novo)
    const p = picoProvavel(t);
    if (!t.processado && t.pico > -60 && (p > ALVO_DI[1] || p < ALVO_DI[0])) {
      const s = sugerirRecVol(cal, recVol, p);
      if (s !== recVol) {
        registro.evento('teste', `Rec Vol ajustado pelo app: ${recVol} → ${s} (pico ${t.pico.toFixed(1)} dBFS, provável ${p.toFixed(1)})`);
        setRecVol(s); setAjuste({ de: recVol, para: s });
        if (ctx().cap?.recVol !== 'nao') await midi!.usbRecVol(s, 0);
      }
    }
  });

  const comecarParte = async (i: number) => {
    if (!motor || !midi) return;
    try {
      await midi.preset(9, desloc, 400);
      await prepararDry();
    } catch (e) {
      if (!(e instanceof Cancelado)) registro.erro('preparar a gravação da parte ' + (i + 1), e);
      return;
    }
    registro.evento('passo', `Gravando a parte ${i + 1} (${PARTES[i].titulo})`);
    motor.iniciar(); setSeg(0); setGravando(i);
  };
  const pararParte = () => {
    if (!motor || gravando === null) return;
    const a = motor.parar();
    const cortado = cortarInicio(fatiar(a, Math.round(0.15 * a.sr), a.canais[0].length));
    const av = avaliarNivel(cortado);
    registro.audio(`parte ${gravando + 1}`, cortado, { teste: av });
    setPartes((l) => l.map((x, k) => (k === gravando ? cortado : x)));
    setGravando(null);
  };

  const salvarDi = () => rodar('Salvando a gravação seca', async () => {
    const j = juntar(partes as Audio[], 1);
    const mono = audio(j.sr, canalForte(j));
    const nome = carimbo() + '.wav';
    await guardar('di/' + nome, wavFloat32(mono));
    setDi({ nome, audio: mono });
  });

  const medirCaminho = () => rodar('Toque Em sem parar (o app alterna Seco / CALIBRA a cada 2 s)', async () => {
    if (!di || !cal) throw new Error('Falta a gravação seca ou a calibração.');
    const r = await medirB(ctx(), recVol);
    setB(r);
    if (!r.valido) throw new Error(`A medição tocando não ficou estável (${r.pares} trechos, variação ${f1(r.espalhamento)} dB). Toque o Em sem parar, batendo sempre com a mesma força, e tente de novo.`);
    ctx().progresso?.(0.9, 'Medindo o retorno no mesmo Rec Vol (não toque)');
    const T = await medirT(ctx(), recVol, cal);
    const ganho = r.B - T;
    const prep = prepararReamp(di.audio, ganho);
    const p: PerfilGuitarra = {
      data: new Date().toISOString(), di: di.nome, recVolDi: recVol, B: +r.B.toFixed(2), ganhoReamp: +ganho.toFixed(2), ganhoAplicado: +prep.aplicado.toFixed(2),
      ...perfilDoDi(di.audio),
    };
    await guardar('perfil-guitarra.json', p);
    registro.evento('teste', 'Perfil da guitarra salvo', p);
    await garantirModo(ctx(), 'nor', 0);
    await aoSalvar();
  });

  const todas = partes.every(Boolean);
  const vereditoTeste = teste && (teste.processado ? { ok: false, txt: 'O agudo veio cortado de repente, como acontece com a simulação de caixa (CAB). Confira na pedaleira GLOB › Other › USB Audio = Dry. Se a tela mostra Dry, pode seguir e me peça para ver o diagnóstico.' }
    : teste.pico > -1 ? { ok: false, txt: 'Estourou. Baixe o Rec Vol.' }
      : teste.pico < -60 ? { ok: false, txt: 'Quase nada chegou. Confira o cabo da guitarra e o volume dela.' }
        : teste.pico < ALVO_DI[0] ? { ok: false, txt: 'Baixo. Suba o Rec Vol.' }
          : teste.pico > ALVO_DI[1] ? { ok: false, txt: 'Um pouco alto. Baixe o Rec Vol.' } : { ok: true, txt: 'Na faixa certa.' });
  const sugestao = teste && !ajuste && !teste.processado && teste.pico > -90 ? sugerirRecVol(cal, recVol, picoProvavel(teste)) : null;
  const recVolEstimado = !!cal && foraDaCurva(cal.curvaRecVol, recVol);

  return (
    <section className="medir-secao">
      {!conectado && <div className="callout nota"><p>Conecte e confirme o preset 160 na etapa 1.</p></div>}
      {perfil && <ResumoPerfil perfil={perfil} />}

      <div className="passo-card">
        <h2>a. Volume da gravação seca</h2>
        <p>Guitarra com o <b>captador da ponte</b> e o volume dela no <b>máximo</b>. O app põe o USB Audio em <b>Dry</b> (e confere pelo som; se não pegar, ele pede para você trocar). Clique em Testar e toque forte, como no refrão: a gravação começa quando o app ouvir a guitarra. O pico tem que ficar na faixa verde do medidor (−12 a −4).</p>
        <div className="acoes rec-vol">
          <span>USB Rec Vol: <b>{recVol}</b></span>
          {[-5, -1, 1, 5].map((d) => <button key={d} className="btn pequeno" disabled={!conectado || trabalho} onClick={() => mudarRecVol(recVol + d)}>{d > 0 ? '+' + d : d}</button>)}
          <button className="btn primario" disabled={!conectado || trabalho || gravando !== null} onClick={testar}><Mic size={18} aria-hidden="true" /> Testar (5 s tocando)</button>
        </div>
        {teste && vereditoTeste && (
          <p className={vereditoTeste.ok ? 'bom-txt' : 'aviso-txt'}>
            Pico {f1(teste.pico)} dBFS · {vereditoTeste.txt}
            {ajuste && <> Já mudei o Rec Vol de {ajuste.de} para <b>{ajuste.para}</b>: clique em Testar de novo.</>}
            {!vereditoTeste.ok && !ajuste && sugestao !== null && sugestao !== recVol && <> <button className="btn pequeno" onClick={() => mudarRecVol(sugestao)}>Usar Rec Vol {sugestao}</button> e teste de novo.</>}
          </p>
        )}
        {recVolEstimado && <p className="aviso-txt">O Rec Vol {recVol} está fora do que a calibração mediu ({Object.keys(cal!.curvaRecVol).map(Number).sort((a, b) => a - b).join(', ')}): o volume do re-amp fica estimado. Refaça a calibração (etapa 2), que agora mede também o 10 e o 15.</p>}
      </div>

      <div className="passo-card">
        <h2>b. Gravar as 3 partes (no seu ritmo)</h2>
        <p>Cada parte é gravada separada: <b>Gravar</b>, toque com calma, <b>Parar</b>. Errou? <b>Regravar</b>. Como ler o desenho: linhas em pé = cordas (da esquerda: Mi grave → mi agudo); <b>●</b> com número = dedo (1 indicador, 2 médio, 3 anelar, 4 mindinho); <b>○</b> = corda solta; <b style={{ color: 'var(--erro)' }}>✕</b> = não toque essa corda.</p>
        {PARTES.map((p, i) => {
          const a = partes[i], av = a ? avaliarNivel(a) : null;
          return (
            <div key={p.id} className={'parte' + (gravando === i ? ' ao-vivo' : '')}>
              <div className="parte-topo">
                <h3>{p.titulo}</h3>
                {gravando === i
                  ? <button className="btn perigo" onClick={pararParte}><Square size={16} aria-hidden="true" /> Parar ({Math.round(seg)} s)</button>
                  : <button className="btn" disabled={!conectado || trabalho || gravando !== null} onClick={() => comecarParte(i)}>{a ? <><RotateCcw size={16} aria-hidden="true" /> Regravar</> : <><Mic size={16} aria-hidden="true" /> Gravar</>}</button>}
              </div>
              <p className="muted">{p.dica}</p>
              <div className="acordes">{p.acordes.map((ac) => <DiagramaAcorde key={ac.nome} a={ac} />)}</div>
              {p.tab && <pre className="tab-guitarra">{p.tab.join('\n')}</pre>}
              {av && (
                <p className={av.processado || av.pico > -1 || av.segundos < 4 ? 'aviso-txt' : 'bom-txt'}>
                  {Math.round(av.segundos)} s · pico {f1(av.pico)} dBFS
                  {av.processado ? ' · o agudo veio cortado como de caixa (CAB): confira se a tela mostra USB Audio = Dry' : av.pico > -1 ? ' · estourou: baixe o Rec Vol e regrave' : av.segundos < 4 ? ' · ficou curto' : ' · ok'}
                </p>
              )}
            </div>
          );
        })}
        <div className="acoes">
          <button className="btn primario" disabled={!todas || trabalho || gravando !== null} onClick={salvarDi}>Juntar e salvar a gravação seca</button>
          {di && <span className="bom-txt"><CircleCheck size={16} aria-hidden="true" /> Salva: medicao/di/{di.nome}</span>}
        </div>
      </div>

      <div className="passo-card">
        <h2>c. Medir o caminho (20 s tocando)</h2>
        <p>Toque o <b>Em</b> sem parar, batendo sempre igual, até a barra acabar. Enquanto isso o app alterna sozinho entre a guitarra seca e o CALIBRA a cada 2 s. Assim ele descobre com que volume a sua guitarra chega no processador, e grava os presets com esse mesmo volume.</p>
        <button className="btn primario" disabled={!conectado || !di || !cal || trabalho || gravando !== null} onClick={medirCaminho}><Play size={18} aria-hidden="true" /> Começar</button>
        {!cal && <p className="muted">Falta a calibração (etapa 2).</p>}
        {!di && <p className="muted">Falta salvar a gravação seca (b).</p>}
        {b && <p className={b.valido ? 'bom-txt' : 'aviso-txt'}>CALIBRA − seco: {f1(b.B, true)} dB {b.manual ? '(medido à mão, em 2 blocos: menos preciso)' : `(${b.pares} trechos, variação ${f1(b.espalhamento)} dB)`}</p>}
      </div>
    </section>
  );
}

function ResumoPerfil({ perfil }: { perfil: PerfilGuitarra }) {
  const falta = perfil.ganhoReamp - perfil.ganhoAplicado;
  const brilho = perfil.centroideHz < 900 ? 'escuro' : perfil.centroideHz < 1600 ? 'equilibrado' : 'brilhante';
  return (
    <div className="passo-card perfil">
      <h2>Sua guitarra <small>{new Date(perfil.data).toLocaleString('pt-BR')}</small></h2>
      <ul className="checklist">
        <Ok sim={null}>Gravação seca: <code>medicao/di/{perfil.di}</code> · Rec Vol {perfil.recVolDi} · pico {f1(perfil.picoDi)} dBFS</Ok>
        <Ok sim={null}>Brilho do captador: <b>{brilho}</b> (centro do espectro em {Math.round(perfil.centroideHz)} Hz)</Ok>
        <Ok sim={null}>Afinação média: {perfil.afinacaoCents === null ? 'não deu para medir' : Math.abs(perfil.afinacaoCents) < 8 ? 'afinada' : `${f1(perfil.afinacaoCents, true)} cents (${perfil.afinacaoCents > 0 ? 'um pouco alta' : 'um pouco baixa'})`}</Ok>
        <Ok sim={falta < 1}>
          Volume do re-amp: precisa de {f1(perfil.ganhoReamp, true)} dB, cabem {f1(perfil.ganhoAplicado, true)} dB.{' '}
          {falta < 1 ? 'A pedaleira vai receber a gravação no mesmo volume da sua guitarra.' : `Faltam ${f1(falta)} dB: os cleans medem certo; os pesados vão sair com um pouco menos de ganho que ao vivo (o relatório avisa).`}
        </Ok>
      </ul>
    </div>
  );
}

// ------------------------------------------------------------------ presets
interface PropsPresets {
  conectado: boolean; cal: Calibracao | null; perfil: PerfilGuitarra | null; srv: EstadoMedicao | null;
  di: { nome: string; audio: Audio } | null; setDi: (d: { nome: string; audio: Audio }) => void; trabalho: boolean;
  rodar: (t: string, f: () => Promise<void>) => Promise<void>; ctx: (e?: Partial<Ctx>) => Ctx; aoSalvar: () => Promise<void>;
}

function MedirPresets({ conectado, cal, perfil, srv, di, setDi, trabalho, rodar, ctx, aoSalvar }: PropsPresets) {
  const { arq } = useDados();
  const [slotsTxt, setSlotsTxt] = useState('1-41');
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [atual, setAtual] = useState<number | null>(null);

  const nomes = useMemo(() => new Map((arq?.presets ?? []).map((p) => [p.slot, p.nome])), [arq]);
  const slots = faixaSlots(slotsTxt);
  const pronto = conectado && !!cal && !!perfil;

  const carregarDi = async () => {
    if (di && di.nome === perfil!.di) return di.audio;
    const a = await lerAudio('di/' + perfil!.di);
    setDi({ nome: perfil!.di, audio: a });
    return a;
  };

  const continuar = (nome: string) => rodar('Abrindo a sessão', async () => {
    const s = await lerSessao(nome);
    if (!s) throw new Error('Essa sessão não tem medidas.json.');
    setSessao(s);
  });

  const medir = (refazer: boolean) => rodar('Medindo os presets (não toque na pedaleira)', async () => {
    const audioDi = await carregarDi();
    const { audio: reamp, aplicado } = prepararReamp(audioDi, perfil!.ganhoReamp);
    const s: Sessao = sessao ?? { data: carimbo(), di: perfil!.di, ganhoAplicado: aplicado, nivelCompleto: perfil!.ganhoReamp - aplicado < 1, medidas: {} };
    // re-amp abaixo da guitarra: mede também a inclinação de cada preset para corrigir o volume dos pesados
    const falta = perfil!.ganhoReamp - aplicado;
    const inclinar = falta >= 1 ? { trecho: trechoInclinacao(audioDi, aplicado), falta } : undefined;
    setSessao(s);
    let rv = cal!.recVolReamp;
    const fazer = slots.filter((x) => refazer || !s.medidas[x]);
    try {
      for (let i = 0; i < fazer.length; i++) {
        const slot = fazer[i], nome = nomes.get(slot) ?? '?';
        setAtual(slot);
        const c = ctx({ progresso: (f) => ctx().progresso?.((i + f) / fazer.length, `Preset ${pad3(slot)} ${nome} (${i + 1} de ${fazer.length})`) });
        const r = await medirPreset(c, slot, nome, reamp, cal!, rv, true, inclinar);
        rv = r.recVol;
        s.medidas[slot] = r.medida;
        await guardar(`sessoes/${s.data}/${pad3(slot)}.wav`, wavPcm16(r.audio));
        await guardar(`sessoes/${s.data}/medidas.json`, s);
        setSessao({ ...s, medidas: { ...s.medidas } });
      }
      const an = analisar(Object.values(s.medidas), arq?.presets ?? [], cal!);
      await guardar(`sessoes/${s.data}/relatorio.md`, relatorio(s, an, cal, perfil));
    } finally {
      setAtual(null);
      await garantirModo(ctx(), 'nor', 0).catch((e) => registro.erro('voltar ao Nor', e));
      await garantirRecVol(ctx(), 50, 0).catch((e) => registro.erro('voltar o Rec Vol', e));
      await aoSalvar();
    }
  });

  // sessão medida antes da correção da folga: mede só a inclinação de cada preset (o resto fica)
  const semInclinacao = sessao && !sessao.nivelCompleto ? Object.values(sessao.medidas).filter((m) => m.inclinacao === undefined).map((m) => m.slot).sort((a, b) => a - b) : [];
  const completar = () => rodar('Completando a sessão: inclinação de cada preset (não toque na pedaleira)', async () => {
    const audioDi = await carregarDi();
    const { aplicado } = prepararReamp(audioDi, perfil!.ganhoReamp);
    const s = sessao!, falta = perfil!.ganhoReamp - s.ganhoAplicado;
    const trecho = trechoInclinacao(audioDi, Math.min(aplicado, s.ganhoAplicado));
    try {
      for (let i = 0; i < semInclinacao.length; i++) {
        const slot = semInclinacao[i], m = s.medidas[slot];
        setAtual(slot);
        const c = ctx({ progresso: (f) => ctx().progresso?.((i + f) / semInclinacao.length, `Preset ${pad3(slot)} ${m.nome} (${i + 1} de ${semInclinacao.length})`) });
        await c.midi.preset(slot, c.desloc, 1500);
        const inc = await medirInclinacao(c, slot, trecho, cal!, m.recVol);
        s.medidas[slot] = { ...m, inclinacao: inc, lufsCorrigido: lufsComFolga({ ...m, inclinacao: inc }, falta) };
        await guardar(`sessoes/${s.data}/medidas.json`, s);
        setSessao({ ...s, medidas: { ...s.medidas } });
      }
      const an = analisar(Object.values(s.medidas), arq?.presets ?? [], cal!);
      await guardar(`sessoes/${s.data}/relatorio.md`, relatorio(s, an, cal, perfil));
    } finally {
      setAtual(null);
      await garantirModo(ctx(), 'nor', 0).catch((e) => registro.erro('voltar ao Nor', e));
      await garantirRecVol(ctx(), 50, 0).catch((e) => registro.erro('voltar o Rec Vol', e));
      await aoSalvar();
    }
  });

  // régua dos controles: o usuário muda o Preset Vol (no 013) ou o AMP Level (no 009) sem salvar; o app mede
  const medirPonto = (qual: 'curvaPresetVol' | 'curvaAmpLevel', v: number) => rodar(`Medindo ${qual === 'curvaPresetVol' ? 'o 013 com Preset Vol' : 'o 009 com AMP Level'} ${v}`, async () => {
    const audioDi = await carregarDi();
    const { aplicado } = prepararReamp(audioDi, perfil!.ganhoReamp);
    const reamp = ganhar(diCurto(audioDi, 4), aplicado);
    const slot = qual === 'curvaPresetVol' ? 13 : 9;
    const r = await medirPreset(ctx(), slot, nomes.get(slot) ?? '', reamp, cal!, cal!.recVolReamp, false);
    registro.evento('teste', `Régua dos controles: ${qual} ${v} → ${r.medida.lufsNorm.toFixed(2)} LUFS`);
    await guardar('calibracao.json', { ...cal!, [qual]: { ...(cal![qual] ?? {}), [v]: +r.medida.lufsNorm.toFixed(2) } });
    await aoSalvar();
  });
  const abrirPonto = (slot: number) => rodar(`Abrindo o ${pad3(slot)}`, async () => { const c = ctx(); await c.midi.preset(slot, c.desloc, 600); });

  const medidas = sessao ? Object.values(sessao.medidas).sort((a, b) => a.slot - b.slot) : [];
  const anteriores = (srv?.sessoes ?? []).filter((s) => s.medidas);

  return (
    <section className="medir-secao">
      {!pronto && <div className="callout nota"><p>Para medir os presets faltam: {[!conectado && 'conectar (1)', !cal && 'calibração (2)', !perfil && 'gravação seca e caminho (3)'].filter(Boolean).join(', ')}.</p></div>}
      <div className="passo-card">
        <h2>Re-amp dos presets (automático, ~35 s cada)</h2>
        <p>O app troca o preset por MIDI, toca a sua gravação seca na pedaleira e grava o que volta. <b>Não mexa em nada</b>: knobs, pedal de expressão e footswitches ficam como o preset abre.</p>
        <div className="campos-linha">
          <label className="campo"><span>Presets</span><input value={slotsTxt} onChange={(e) => setSlotsTxt(e.target.value)} disabled={trabalho} /><small>{slots.length} presets (ex.: 1-41 ou 9,13,15)</small></label>
          <label className="campo"><span>Sessão</span>
            <select value={sessao?.data ?? ''} disabled={trabalho} onChange={(e) => (e.target.value ? continuar(e.target.value) : setSessao(null))}>
              <option value="">Nova sessão</option>
              {anteriores.map((s) => <option key={s.nome} value={s.nome}>Continuar {s.nome} ({s.wavs} medidos)</option>)}
            </select>
          </label>
        </div>
        <div className="acoes">
          <button className="btn primario" disabled={!pronto || trabalho || !slots.length} onClick={() => medir(false)}><Play size={18} aria-hidden="true" /> {medidas.length ? 'Continuar' : 'Começar'}</button>
          {medidas.length > 0 && <button className="btn" disabled={!pronto || trabalho} onClick={() => medir(true)}>Refazer os da lista</button>}
          {semInclinacao.length > 0 && <button className="btn" disabled={!pronto || trabalho} onClick={completar}>Completar a sessão ({semInclinacao.length} presets, ~{Math.ceil(semInclinacao.length * 17 / 60)} min)</button>}
          {trabalho && <span className="muted"><Pause size={14} aria-hidden="true" /> "Parar" lá em cima pausa; o que já foi medido fica salvo.</span>}
        </div>
      </div>

      {medidas.length > 0 && (
        <div className="tabela-rolar"><table className="tabela-medir">
          <caption>Sessão {sessao!.data}{!sessao!.nivelCompleto && (semInclinacao.length ? ' · re-amp abaixo do nível da guitarra: falta "Completar a sessão"' : ' · re-amp abaixo da guitarra, corrigido pela inclinação')}</caption>
          <thead><tr><th scope="col">Slot</th><th scope="col">Nome</th><th scope="col">LUFS</th><th scope="col">Inclinação</th><th scope="col">Pico</th>{FAIXA_LISTA.map((f) => <th key={f} scope="col">{NOMES_FAIXAS[f]}</th>)}<th scope="col">Aviso</th></tr></thead>
          <tbody>
            {medidas.map((m) => (
              <tr key={m.slot} className={atual === m.slot ? 'atual' : ''}>
                <td>{pad3(m.slot)}</td><td>{m.nome}</td><td><b>{f1(lufsDaMedida(m))}</b></td><td>{m.inclinacao === undefined ? '—' : m.inclinacao.toFixed(2)}</td><td>{f1(m.pico)}</td>
                {FAIXA_LISTA.map((f) => <td key={f}>{f1(m.faixas[f])}</td>)}
                <td className="aviso-txt">{m.aviso}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}

      <div className="passo-card" id="regua-controles">
        <h2>Régua dos controles (~4 min, à mão)</h2>
        {(problemaNaCurva(cal?.curvaPresetVol) && cal?.curvaPresetVol) && <p className="aviso-txt">A régua do Preset Vol medida não serve: {problemaNaCurva(cal?.curvaPresetVol)}. Ela vai ser refeita sozinha com cópias do 013 gravadas na pedaleira (bancada de teste).</p>}
        <p>Para o app sugerir o <b>Preset Vol</b> e o <b>AMP Level</b> certos, ele precisa saber quanto cada um muda o volume. Você muda o valor na pedaleira <b>sem salvar</b> e clica no botão do mesmo valor. No fim, troque de preset sem salvar.</p>
        <PontosRegua titulo="1. Preset Vol, no 013" slot={13} valores={[20, 40, 60, 80, 100]} medidos={cal?.curvaPresetVol} menu="o Preset Vol (no menu do preset)"
          desabilitado={!pronto || trabalho} abrir={() => abrirPonto(13)} medir={(v) => medirPonto('curvaPresetVol', v)} />
        <PontosRegua titulo="2. AMP Level, no 009" slot={9} valores={[40, 60, 80, 100]} medidos={cal?.curvaAmpLevel} menu="o Level do bloco AMP"
          desabilitado={!pronto || trabalho} abrir={() => abrirPonto(9)} medir={(v) => medirPonto('curvaAmpLevel', v)} />
      </div>
    </section>
  );
}

function PontosRegua({ titulo, slot, valores, medidos, menu, desabilitado, abrir, medir }: {
  titulo: string; slot: number; valores: number[]; medidos?: Record<string, number>; menu: string;
  desabilitado: boolean; abrir: () => void; medir: (v: number) => void;
}) {
  const feitos = valores.filter((v) => medidos?.[v] !== undefined).length;
  return (
    <div className="regua-pontos">
      <h3>{titulo} {feitos >= 2 && <span className="bom-txt">· {feitos} de {valores.length} medidos</span>}</h3>
      <p className="muted">Clique em <b>Abrir o {pad3(slot)}</b>. Depois, para cada valor: mude {menu} na pedaleira e clique no botão do valor.</p>
      <div className="acoes">
        <button className="btn" disabled={desabilitado} onClick={abrir}>Abrir o {pad3(slot)}</button>
        {valores.map((v) => (
          <button key={v} className={'btn pequeno' + (medidos?.[v] !== undefined ? ' feito' : '')} disabled={desabilitado} onClick={() => medir(v)}>
            {v}{medidos?.[v] !== undefined && ` ✓ ${f1(medidos[v] - (medidos[valores[0]] ?? medidos[v]), true)} dB`}
          </button>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ resultados
function Resultados({ srv, cal, perfil, presets, recarregar }: { srv: EstadoMedicao | null; cal: Calibracao | null; perfil: PerfilGuitarra | null; presets: import('../../shared/tipos').Preset[]; recarregar: () => void }) {
  const lista = (srv?.sessoes ?? []).filter((s) => s.medidas);
  const [nome, setNome] = useState<string>('');
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [marcados, setMarcados] = useState<Set<number>>(new Set());
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmar, dialogo] = useConfirmar();
  useEffect(() => { if (!nome && lista.length) setNome(lista[0].nome); }, [lista, nome]);
  useEffect(() => { if (nome) lerSessao(nome).then(setSessao); }, [nome]);
  const an = useMemo(() => (sessao ? analisar(Object.values(sessao.medidas) as MedidaPreset[], presets, cal ?? undefined) : null), [sessao, presets, cal]);
  const aplicavel = (l: Linha) => l.slot > 8 && (l.sugestaoVol !== undefined || l.sugestaoAmpLevel !== undefined);
  // marca sozinho só o que fica dentro da tolerância; o que "não alcança" fica para você decidir
  useEffect(() => { if (an) setMarcados(new Set(an.linhas.filter((l) => aplicavel(l) && l.falta === undefined).map((l) => l.slot))); }, [an]);

  if (!lista.length) return <section className="medir-secao"><div className="callout nota"><p>Nenhuma sessão medida ainda (etapa 4).</p></div></section>;

  const aplicar = async () => {
    const linhas = an!.linhas.filter((l) => marcados.has(l.slot) && aplicavel(l));
    const mudancas = linhas.map((l) => ({ slot: l.slot, vol: l.sugestaoVol ?? l.vol!, ...(l.sugestaoAmpLevel !== undefined && { ampLevel: l.sugestaoAmpLevel }) }));
    const maior = Math.max(...linhas.map((l) => Math.min(MAX_POR_RODADA, Math.abs(l.dif))));
    const ok = await confirmar({
      titulo: `Mudar o volume de ${linhas.length} presets?`,
      texto: <>
        <p>Maior mudança: <b>{f1(maior)} dB</b> (o limite por rodada é {MAX_POR_RODADA} dB). Confira se faz sentido antes de mandar para a pedaleira.</p>
        <ul className="lista-mudancas">{linhas.map((l) => <li key={l.slot}>{pad3(l.slot)} {l.nome}: {l.sugestao}</li>)}</ul>
        <p className="muted">Dá para desfazer na aba Presets. Depois de aplicar, meça de novo os mudados antes de aplicar outra vez.</p>
      </>,
      sim: 'Mudar o volume',
    });
    registro.evento('usuario', ok ? `Confirmou aplicar o volume em ${linhas.length} presets` : 'Desistiu de aplicar o volume', mudancas);
    if (!ok) return;
    const r = await fetch('/api/presets/volumes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mudancas }) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? `Volume mudado em ${mudancas.length} presets (dá para desfazer na aba Presets). Falta passar para a pedaleira: Share all (backup) → Pedaleira → lote → Import all. Depois meça de novo só esses: ${mudancas.map((m) => m.slot).join(',')}.` : j.erro || 'Falhou.');
    if (r.ok) {
      const s = { ...sessao!, aplicadoEm: new Date().toISOString() };
      await guardar(`sessoes/${s.data}/medidas.json`, s);
      setSessao(s);
      recarregar();
    }
  };
  const salvarRel = async () => { await guardar(`sessoes/${sessao!.data}/relatorio.md`, relatorio(sessao!, an!, cal, perfil)); setMsg(`Relatório salvo em medicao/sessoes/${sessao!.data}/relatorio.md`); };
  const cor = (d: number) => (d > 2 ? 'quente' : d < -2 ? 'frio' : '');

  return (
    <section className="medir-secao">
      <div className="campos-linha">
        <label className="campo"><span>Sessão</span>
          <select value={nome} onChange={(e) => setNome(e.target.value)}>{lista.map((s) => <option key={s.nome} value={s.nome}>{s.nome}</option>)}</select>
        </label>
        <div className="acoes"><button className="btn" onClick={salvarRel} disabled={!an}>Salvar relatório</button></div>
      </div>
      {msg && <div className="callout dica" role="status"><p>{msg}</p></div>}
      {dialogo}
      {an && sessao && <>
        <p>Régua: <b>{f1(an.alvo)} LUFS</b>, a mediana dos seus presets (sem os solos). Solos miram +2 dB. Dentro de ±1 dB está bom. No máximo ±{MAX_POR_RODADA} dB por rodada.
          {!sessao.nivelCompleto && (Object.values(sessao.medidas).every((m) => m.lufsCorrigido !== undefined)
            ? ' O re-amp ficou abaixo da guitarra, e o volume foi corrigido pela inclinação de cada preset.'
            : ' ⚠ O re-amp ficou abaixo do nível da guitarra: o volume dos pesados é aproximado. Na etapa 4, use "Completar a sessão".')}</p>
        {!an.temRegua && <div className="callout atencao"><p><b>Para aplicar, falta uma régua dos controles que funcione</b> ({an.problemaRegua}). Sem ela o app não sabe quanto cada passo do Preset Vol muda o volume, e a sugestão sai só em dB.</p></div>}
        <div className="tabela-rolar"><table className="tabela-medir">
          <caption>Volume</caption>
          <thead><tr><th scope="col">Aplicar</th><th scope="col">Slot</th><th scope="col">Nome</th><th scope="col">Família</th><th scope="col">LUFS</th><th scope="col">Alvo</th><th scope="col">Diferença</th><th scope="col">Preset Vol</th><th scope="col">AMP Level</th><th scope="col">Sugestão</th></tr></thead>
          <tbody>
            {an.linhas.map((l) => (
              <tr key={l.slot}>
                <td>{aplicavel(l) && <input type="checkbox" aria-label={'Aplicar no ' + pad3(l.slot)} checked={marcados.has(l.slot)} onChange={(e) => { const n = new Set(marcados); if (e.target.checked) n.add(l.slot); else n.delete(l.slot); setMarcados(n); }} />}</td>
                <td>{pad3(l.slot)}</td><td>{l.nome}</td><td>{l.familia}{l.papel === 'solo' && ' (solo)'}</td>
                <td>{f1(l.lufs)}</td><td>{f1(l.alvo)}</td>
                <td className={Math.abs(l.dif) > 1 ? 'aviso-txt' : 'bom-txt'}>{f1(l.dif, true)}</td>
                <td>{l.vol ?? '—'}</td><td>{l.ampLevel ?? '—'}</td>
                <td className={l.falta !== undefined ? 'aviso-txt' : ''}>{l.slot <= 8 ? <span className="muted">fábrica (régua)</span> : l.sugestao || '✔'}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {sessao.aplicadoEm
          ? <div className="callout nota"><p>O volume desta sessão já foi aplicado em {new Date(sessao.aplicadoEm).toLocaleString('pt-BR')}. Para aplicar de novo, primeiro passe para a pedaleira (Import all) e meça de novo os mudados (etapa 4, nova sessão).</p></div>
          : <div className="acoes"><button className="btn primario" disabled={!marcados.size} onClick={aplicar}>Aplicar o volume nos {marcados.size} marcados</button></div>}

        <div className="tabela-rolar"><table className="tabela-medir tons">
          <caption>Equilíbrio tonal: diferença para a mediana da família (dB). Vermelho = sobra; azul = falta.</caption>
          <thead><tr><th scope="col">Slot</th><th scope="col">Nome</th>{FAIXA_LISTA.map((f) => <th key={f} scope="col">{NOMES_FAIXAS[f]}</th>)}<th scope="col">Atenção</th></tr></thead>
          <tbody>
            {an.linhas.map((l) => (
              <tr key={l.slot}><td>{pad3(l.slot)}</td><td>{l.nome}</td>
                {FAIXA_LISTA.map((f) => <td key={f} className={cor(l.delta[f])}>{f1(l.delta[f], true)}</td>)}
                <td>{l.atencao.join(', ')}</td></tr>
            ))}
          </tbody>
        </table></div>
        <div className="callout nota"><p>Os ajustes de timbre (aspereza, caixa, lama) o Claude faz lendo o <code>relatorio.md</code>: mudanças pequenas, uma causa por vez, sem mexer nos presets de fábrica.</p></div>
      </>}
    </section>
  );
}

// ------------------------------------------------------------------ etapa 1: teste dos comandos
interface PropsComandos {
  midi: Midi; cap: CapacidadesMidi; mudarCap: (p: Partial<CapacidadesMidi>) => void; trabalho: boolean;
  rodar: (t: string, f: () => Promise<void>) => Promise<void>; ctx: (e?: Partial<Ctx>) => Ctx; setErro: (e: string | null) => void;
}
type Pergunta = null | 'preset' | 'calibra' | 'escala' | 'modo';

function TesteComandos({ midi, cap, mudarCap, trabalho, rodar, ctx, setErro }: PropsComandos) {
  const [pergunta, setPergunta] = useState<Pergunta>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [semCalibra, setSemCalibra] = useState(false);
  const [modos, setModos] = useState<TesteModos | null>(null);
  const d0 = cap.desloc ?? 0;
  const avisar = (t: string | null) => { setMsg(t); if (t) registro.evento('mensagem', t); };
  const perguntar = (p: Pergunta) => { setPergunta(p); setMsg(null); };
  const respondeu = (o: string, dados?: unknown) => registro.evento('usuario', o, dados);

  // 1. Program Change no banco 0
  const abrir9 = () => rodar('Abrindo o preset 9', async () => { await midi.enviarPreset(9, d0); perguntar('preset'); });
  const resp9 = (n: number) => {
    const r = lerTela(9, d0, n);
    respondeu(`A tela mostra o ${n} (o app pediu o 9)`, r);
    if (r.tipo === 'ok') { mudarCap({ desloc: d0 }); setPergunta(null); return; }
    if (r.tipo === 'desloc') {
      mudarCap({ desloc: r.desloc });
      avisar(`Abriu o ${n}: o número estava 1 fora. Corrigi e mandei de novo. Que número aparece agora?`);
      rodar('Corrigindo o número', () => midi.enviarPreset(9, r.desloc));
      return;
    }
    avisar(`Abriu o ${n}, que não bate com nada que eu esperava. Confira o número da tela e clique em "Abrir o 9" de novo.`);
  };

  // 2. Banco (CC0) para o 160
  const abrir160 = () => rodar('Abrindo o preset 160', async () => {
    midi.bancoFunciona = null; setSemCalibra(false);
    if (cap.banco === 'nao') { mudarCap({ banco: null, pausaBanco: 300 }); midi.pausaBanco = 300; }
    await midi.enviarPreset(SLOT_CALIBRA, d0);
    perguntar('calibra');
  });
  const resp160 = (n: number) => {
    const r = lerTela(SLOT_CALIBRA, d0, n);
    respondeu(`A tela mostra o ${n} (o app pediu o 160, pausa ${midi.pausaBanco} ms)`, r);
    if (r.tipo === 'ok') { mudarCap({ banco: 'sim' }); setPergunta(null); return; }
    if (r.tipo === 'estranho') { avisar(`Abriu o ${n}, que não bate com nada que eu esperava. Confira o número da tela e clique em "Abrir o 160" de novo.`); return; }
    if (r.tipo === 'desloc') {
      mudarCap({ desloc: r.desloc });
      avisar(`Abriu o ${n}: o número estava 1 fora. Corrigi e mandei de novo. Que número aparece agora?`);
      rodar('Corrigindo o número', () => midi.enviarPreset(SLOT_CALIBRA, r.desloc));
      return;
    }
    if (cap.pausaBanco < 1000) {
      mudarCap({ pausaBanco: 1000 }); midi.pausaBanco = 1000;
      avisar(`Abriu o ${n}: a pedaleira ignorou a troca de banco (os presets 129–160 ficam no banco 2 do MIDI). Mandei de novo, mais devagar (1 s entre o banco e o preset). Que número aparece agora?`);
      rodar('Tentando mais devagar', () => midi.enviarPreset(SLOT_CALIBRA, d0));
      return;
    }
    mudarCap({ banco: 'nao', pausaBanco: 300 }); midi.pausaBanco = 300; midi.bancoFunciona = false;
    avisar(`Abriu o ${n} de novo: esta pedaleira não aceita abrir os presets 129–160 pelo MIDI (❓). Sem problema: escolha o 160 nela agora (knob ou footswitches) e clique em "Está no 160 · CALIBRA". Durante a medição, quando o app precisar do 160, ele pede.`);
  };

  // 3. Escala dos CCs 58–61
  const v75 = valorCC(75, 100, 'escala');
  const mandar75 = () => rodar('Mandando o USB Rec Vol para o teste da escala', async () => {
    await midi.cc(61, v75, `CC61 = ${v75} → teste da escala: a tela mostra 75 se a pedaleira usa 0–127, ${v75} se usa o valor direto`);
    perguntar('escala');
  });
  const respEscala = (n: number | null) => {
    const e = n === null ? null : lerEscala(n);
    respondeu(n === null ? 'A tela do USB Rec Vol não mudou' : `A tela do USB Rec Vol mostra ${n} (o app mandou CC61 = ${v75})`, { escala: e });
    const escolhida = e ?? 'escala';
    mudarCap({ escala: escolhida, escalaDuvida: e ? undefined : n ?? -1 });
    midi.escala = escolhida;
    setPergunta(null);
    if (!e) avisar(n === null
      ? 'A tela não mudou. Pode ser que ela só atualize ao sair e entrar no menu, ou que o CC61 não chegue. Sigo com a escala da tabela oficial (0–127) e o teste dos modos confere pelo som. ❓'
      : `A tela mostrou ${n}, que não é nem 75 nem ${v75}. Anotei e sigo com a escala da tabela oficial (0–127). ❓`);
    rodar('Voltando o USB Rec Vol para 50', () => midi.usbRecVol(50));
  };

  // 4. Modos do USB Audio e Rec Vol, pelo som
  const testarM = () => rodar('Testando os 4 modos do USB Audio (não toque, ~20 s)', async () => {
    setModos(null);
    const r = await testarModos(ctx());
    setModos(r);
    mudarCap({ retorno: r.retorno, recVolDb: r.recVolDb ?? undefined, recVol: r.recVolDb === null ? null : Math.abs(r.recVolDb) >= 2 ? 'sim' : 'nao' });
    if (r.avisos.length) avisar(r.avisos.join(' '));
    perguntar('modo');
  });
  const respModo = (m: ModoUsb | null) => {
    respondeu(m ? `A tela do USB Audio mostra ${NOME_MODO[m]} (o app mandou Dry)` : 'Não achou o menu do USB Audio');
    let funciona: boolean;
    if (m) funciona = m === 'dry';
    else {
      // sem a tela, decide pelo som: Dry e Nor têm que soar diferente (no Nor o som do PC volta pelo loopback)
      const r = cap.retorno;
      funciona = !!r?.nor && !!r?.dry && r.nor.volta !== r.dry.volta;
    }
    mudarCap(funciona ? { usbAudio: 'sim' } : { usbAudio: 'nao', retorno: undefined });
    setPergunta(null);
    if (funciona) rodar('Voltando o USB Audio para Nor', () => midi.usbAudio('nor'));
    else avisar('O CC59 não trocou o modo (❓). Sem problema: quando o app precisar de um modo (Dry, Resample, Nor), ele pede para você trocar na pedaleira, em GLOB › Other › USB Audio. Agora deixe em Nor.');
  };

  const estado = (v: unknown) => (v === null || v === undefined ? null : v !== 'nao');
  const p1 = cap.desloc !== null, p2 = cap.banco !== null, p3 = cap.escala !== null;

  return (
    <div className="passo-card teste-comandos">
      <h2>Teste dos comandos</h2>
      <p>O app confere, um por um, os comandos que ele manda pela USB. Olhe a tela da pedaleira e responda. O que não funcionar vira <b>à mão</b>: o app pede, você faz, e ele segue.</p>
      {msg && <p className="callout atencao" role="status">{msg}</p>}
      <ol className="comandos">
        <li>
          <Ok sim={estado(p1 ? 'sim' : null)}><b>Trocar de preset.</b> {p1 ? `Funciona (deslocamento ${cap.desloc}).` : 'O app abre o 9.'}</Ok>
          <div className="acoes"><button className="btn" disabled={trabalho} onClick={abrir9}>{p1 ? 'Testar de novo' : 'Abrir o 9 na pedaleira'}</button></div>
          {pergunta === 'preset' && <>
            <NumeroTela rotulo="Que número aparece na tela?" onNumero={resp9} />
            <div className="acoes"><button className="btn" onClick={() => { respondeu('Não mudou nada (pedido: 9)'); setErro('A pedaleira não trocou de preset: o MIDI não chegou. Confira se o cabo USB é o mesmo do áudio, recarregue a página e conecte de novo.'); }}>Não mudou nada</button></div>
          </>}
        </li>
        <li className={p1 ? '' : 'apagado'}>
          <Ok sim={cap.banco === null ? null : true}><b>Abrir o 160 CALIBRA</b> (banco 2 do MIDI). {cap.banco === 'sim' ? `Funciona${cap.pausaBanco > 300 ? ' com 1 s de pausa' : ''}.` : cap.banco === 'nao' ? 'À mão: o app pede quando precisar.' : ''}</Ok>
          <div className="acoes"><button className="btn" disabled={trabalho || !p1} onClick={abrir160}>{p2 ? 'Testar de novo' : 'Abrir o 160 na pedaleira'}</button></div>
          {pergunta === 'calibra' && (cap.banco === 'nao' ? (
            <div className="acoes">
              <button className="btn primario" onClick={() => { midi.atual = SLOT_CALIBRA; respondeu('Escolheu o 160 à mão'); setPergunta(null); }}>Está no 160 · CALIBRA</button>
              <button className="btn" onClick={() => { respondeu('160 com outro nome'); setSemCalibra(true); setPergunta(null); }}>160, mas com outro nome</button>
            </div>
          ) : <>
            <div className="acoes">
              <button className="btn" onClick={() => resp160(SLOT_CALIBRA)}>160 · CALIBRA</button>
              <button className="btn" onClick={() => { respondeu('160 com outro nome'); mudarCap({ banco: 'sim' }); setSemCalibra(true); setPergunta(null); }}>160, mas com outro nome</button>
              <button className="btn" onClick={() => { respondeu('Não mudou nada (pedido: 160)'); setErro('A pedaleira não trocou de preset: o MIDI não chegou. Confira o cabo, recarregue a página e conecte de novo.'); }}>Não mudou nada</button>
            </div>
            <NumeroTela rotulo="Outro número? Digite o que aparece na tela" onNumero={resp160} />
          </>)}
          {semCalibra && <div className="callout atencao"><p>O CALIBRA ainda não está na pedaleira. Vá em <Link to="/pedaleira">Pedaleira</Link>, guarde um <b>Share all</b>, monte o arquivo completo com o <b>160</b> e faça o <b>Import all</b>. Depois volte aqui.</p></div>}
        </li>
        <li className={p2 ? '' : 'apagado'}>
          <Ok sim={cap.escala === null ? null : !cap.escalaDuvida}><b>Escala dos comandos de volume e modo.</b> {cap.escala === 'escala' ? (cap.escalaDuvida ? 'Sem confirmação na tela: usando 0–127 (tabela oficial). ❓' : 'A pedaleira usa 0–127, como diz a tabela oficial.') : cap.escala === 'direto' ? 'A pedaleira usa o valor direto (0–3, 0–100).' : 'O app muda o USB Rec Vol e você diz o número.'}</Ok>
          <div className="acoes"><button className="btn" disabled={trabalho || !p2} onClick={mandar75}>{p3 ? 'Testar de novo' : 'Mudar o USB Rec Vol'}</button></div>
          {pergunta === 'escala' && <>
            <p>Na pedaleira, abra <b>GLOB › Other › USB Rec Vol</b>. Se já estava nessa tela, saia e entre de novo.</p>
            <NumeroTela rotulo="Que número aparece no USB Rec Vol?" max={127} onNumero={respEscala} />
            <div className="acoes"><button className="btn" onClick={() => respEscala(null)}>Não mudou / não achei</button></div>
          </>}
        </li>
        <li className={p3 ? '' : 'apagado'}>
          <Ok sim={cap.usbAudio === null ? null : cap.usbAudio === 'sim'}><b>Modos do USB Audio</b> (Nor, No, Resample, Dry) e <b>Rec Vol</b>. {cap.usbAudio === 'sim' ? 'Funcionam pelo MIDI.' : cap.usbAudio === 'nao' ? 'À mão: o app pede quando precisar.' : 'O app toca um chiado curto em cada modo e vê o que volta.'}</Ok>
          <div className="acoes"><button className="btn primario" disabled={trabalho || !p3} onClick={testarM}>{cap.usbAudio !== null ? 'Testar de novo' : 'Testar (não toque, ~20 s)'}</button></div>
          {(modos || cap.retorno) && <TabelaModos retorno={modos?.retorno ?? cap.retorno!} recVolDb={modos?.recVolDb ?? cap.recVolDb ?? null} />}
          {pergunta === 'modo' && <>
            <p>O app acabou de mandar <b>Dry</b>. Na pedaleira, abra <b>GLOB › Other › USB Audio</b> (se já estava nessa tela, saia e entre de novo). O que aparece?</p>
            <div className="acoes">
              {MODOS_USB.map((m) => <button key={m} className="btn" onClick={() => respModo(m)}>{NOME_MODO[m]}</button>)}
              <button className="btn" onClick={() => respModo(null)}>Não achei</button>
            </div>
          </>}
        </li>
      </ol>
      {comandosOk(cap) && <div className="acoes"><button className="btn pequeno" disabled={trabalho} onClick={() => { respondeu('Refazer o teste dos comandos'); mudarCap(capacidadesVazias()); setModos(null); }}>Refazer o teste do zero</button></div>}
    </div>
  );
}

function TabelaModos({ retorno, recVolDb }: { retorno: CapacidadesMidi['retorno'] & object; recVolDb: number | null }) {
  return (
    <div className="tabela-rolar"><table className="tabela-medir">
      <caption>O que voltou pela USB em cada modo (chiado tocado no CALIBRA)</caption>
      <thead><tr><th scope="col">Modo</th><th scope="col">Voltou?</th><th scope="col">Semelhança</th><th scope="col">Nível</th><th scope="col">Atraso</th></tr></thead>
      <tbody>
        {MODOS_USB.map((m) => { const r = retorno[m]; return (
          <tr key={m}><td>{NOME_MODO[m]}</td><td>{r ? (r.volta ? 'sim' : 'não') : '—'}</td><td>{r ? r.forca.toFixed(2) : '—'}</td><td>{r && r.volta ? f1(r.nivel, true) + ' dB' : '—'}</td><td>{r && r.volta ? r.atrasoMs + ' ms' : '—'}</td></tr>
        ); })}
      </tbody>
      <tfoot><tr><td colSpan={5}>Rec Vol 40 → 60: {recVolDb === null ? 'não deu para medir (o chiado não voltou em Resample)' : `${f1(recVolDb, true)} dB${Math.abs(recVolDb) < 2 ? ' — quase nada: o CC61 parece não funcionar' : ''}`}</td></tr></tfoot>
    </table></div>
  );
}

// ------------------------------------------------------------------ diagnóstico
function PainelDiagnostico() {
  const [, tick] = useState(0);
  const [aberto, setAberto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => registro.ouvir(() => tick((x) => x + 1)), []);
  const ev = registro.eventos;
  const copiar = async () => {
    await registro.salvar();
    try { await navigator.clipboard.writeText(registro.resumo()); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { setCopiado(false); }
  };
  return (
    <details className="medir-diag" onToggle={(e) => setAberto((e.target as HTMLDetailsElement).open)}>
      <summary>Diagnóstico ({ev.length} eventos)</summary>
      <p className="muted">Tudo o que o app mandou para a pedaleira, o que voltou pela USB, as mensagens e as suas respostas. Fica salvo em <code>{registro.arquivo}</code>, e os áudios dos testes na pasta de mesmo nome. Deu algo errado? Diga ao Claude: <b>veja o último diagnóstico</b>.</p>
      <div className="acoes">
        <button className="btn pequeno" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar resumo'}</button>
        <button className="btn pequeno" onClick={() => registro.salvar()}>Salvar agora</button>
      </div>
      {aberto && <pre className="diag-log" aria-live="off">{ev.slice(-200).map((e) => registro.linha(e)).join('\n')}</pre>}
    </details>
  );
}
