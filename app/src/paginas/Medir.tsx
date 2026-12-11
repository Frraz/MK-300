// Aba Medir: conexão, calibração, guitarra, re-amp dos presets e resultados. Tudo guiado; o app comanda a pedaleira por MIDI.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, CircleX, LoaderCircle, Mic, Square, RotateCcw, Play, Pause, Plug, TriangleAlert } from 'lucide-react';
import { useDados } from '../dados';
import { Medidor } from '../componentes/Medidor';
import { DiagramaAcorde } from '../componentes/DiagramaAcorde';
import { Motor, acharDispositivos, type Diagnostico } from '../medir/audio';
import { Midi, NOME_MODO } from '../medir/midi';
import { PARTES } from '../medir/roteiro';
import {
  Cancelado, avaliarNivel, calibrar, medirB, medirPreset, medirT, perfilDoDi, prepararReamp, sugerirRecVol, testarUsbAudio,
  type Ctx, type ResultadoB, type TesteNivel, type TesteUsb,
} from '../medir/passos';
import { carimbo, estadoMedicao, guardar, lerAudio, lerSessao, prepararSistema, type EstadoMedicao } from '../medir/servidor';
import { audio, canalForte, fatiar, juntar, wavFloat32, wavPcm16, FAIXA_LISTA, NOMES_FAIXAS, type Audio } from '../../shared/analise-audio';
import { SLOT_CALIBRA, analisar, relatorio, type Calibracao, type MedidaPreset, type PerfilGuitarra, type Sessao } from '../../shared/medicao';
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

export function Medir() {
  const { arq, recarregar } = useDados();
  const [motor, setMotor] = useState<Motor | null>(null);
  const [midi, setMidi] = useState<Midi | null>(null);
  const [srv, setSrv] = useState<EstadoMedicao | null>(null);
  const [aba, setAba] = useState<Aba>('conexao');
  const [trabalho, setTrabalho] = useState<{ txt: string; f: number } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [conexao, setConexao] = useState<InfoConexao | null>(null);
  const [testeUsb, setTesteUsb] = useState<TesteUsb | null>(null);
  const [desloc, setDesloc] = useState<0 | 1 | null>(() => { const v = localStorage.getItem('mk300-pc-desloc'); return v === '0' || v === '1' ? (+v as 0 | 1) : null; });
  const [pcPergunta, setPcPergunta] = useState(false);
  const [semCalibra, setSemCalibra] = useState(false);
  const [di, setDi] = useState<{ nome: string; audio: Audio } | null>(null);
  const [, redesenhar] = useState(0);
  const cancelar = useRef(false);
  const motorRef = useRef<Motor | null>(null);
  const midiRef = useRef<Midi | null>(null);

  const recarregarSrv = useCallback(() => estadoMedicao().then(setSrv).catch((e) => setErro(e.message)), []);
  useEffect(() => { recarregarSrv(); }, [recarregarSrv]);
  useEffect(() => () => {
    // ao sair da aba: para o que estiver rodando, pedaleira de volta ao normal e áudio fechado
    cancelar.current = true;
    const m = midiRef.current;
    if (m) { m.usbAudio('nor', 0).then(() => m.usbRecVol(50, 0)).catch(() => {}); }
    motorRef.current?.fechar().catch(() => {});
  }, []);
  useEffect(() => { if (desloc !== null) localStorage.setItem('mk300-pc-desloc', String(desloc)); }, [desloc]);

  const cal = srv?.calibracao ?? null;
  const perfil = srv?.perfil ?? null;
  const conectado = !!motor && !!midi;

  const ctx = (extra?: Partial<Ctx>): Ctx => ({
    motor: motor!, midi: midi!, desloc: desloc ?? 0, cancelar: () => cancelar.current,
    progresso: (f, txt) => setTrabalho((t) => ({ txt: txt ?? t?.txt ?? '', f })), ...extra,
  });

  async function rodar(txt: string, fn: () => Promise<void>) {
    setErro(null); cancelar.current = false; setTrabalho({ txt, f: 0 });
    try { await fn(); } catch (e) { if (!(e instanceof Cancelado)) setErro((e as Error).message); } finally { setTrabalho(null); redesenhar((x) => x + 1); }
  }

  const conectar = () => rodar('Conectando à MK300', async () => {
    const prep = await prepararSistema().catch((e) => ({ sistema: '?', feito: [] as string[], avisos: [(e as Error).message] }));
    const m = await Motor.abrir();
    const d = await acharDispositivos();
    let mi: Midi | null = null, erroMidi: string | undefined;
    try { mi = await Midi.abrir(); } catch (e) { erroMidi = (e as Error).message; }
    motorRef.current = m; midiRef.current = mi;
    setMotor(m); setMidi(mi);
    setConexao({ prep, entrada: d.entrada?.label, saida: d.saida?.label, midi: mi?.nome, erroMidi, diag: m.diag });
  });

  const normal = () => rodar('Voltando a pedaleira ao normal', async () => { await midi!.usbAudio('nor'); await midi!.usbRecVol(50); });

  const passosOk: Record<Aba, boolean> = {
    conexao: conectado && desloc !== null && !!testeUsb?.voltaResample && !testeUsb.voltaNo,
    calibracao: !!cal,
    guitarra: !!perfil,
    presets: !!srv?.sessoes.some((s) => s.medidas),
    resultados: false,
  };

  return (
    <div className="pagina medir">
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

          {conectado && (
            <div className="passo-card">
              <h2>Preset de calibração (160 CALIBRA)</h2>
              <p>É um preset com <b>todos os blocos desligados</b>: a pedaleira vira um fio. O app usa ele para medir o caminho do som.</p>
              <div className="acoes">
                <button className="btn" disabled={!!trabalho} onClick={() => rodar('Abrindo o preset 160', async () => { await midi.preset(SLOT_CALIBRA, desloc ?? 0); setPcPergunta(true); setSemCalibra(false); })}>Abrir o 160 na pedaleira</button>
              </div>
              {pcPergunta && (
                <>
                  <p><b>O que a tela da pedaleira mostra agora?</b></p>
                  <div className="acoes">
                    <button className="btn" onClick={() => { setDesloc(desloc ?? 0); setPcPergunta(false); }}>160 · CALIBRA</button>
                    <button className="btn" onClick={() => rodar('Corrigindo o número', async () => { const d: 0 | 1 = (desloc ?? 0) === 0 ? 1 : 0; setDesloc(d); await midi.preset(SLOT_CALIBRA, d); })}>159 ou 161 (número errado)</button>
                    <button className="btn" onClick={() => { setSemCalibra(true); setPcPergunta(false); }}>160, mas com outro nome</button>
                    <button className="btn" onClick={() => setErro('A pedaleira não trocou de preset: o MIDI não chegou. Confira se o cabo é o mesmo do áudio e recarregue a página.')}>Não mudou nada</button>
                  </div>
                </>
              )}
              {semCalibra && (
                <div className="callout atencao">
                  <p>O CALIBRA ainda não está na pedaleira. Vá em <Link to="/pedaleira">Pedaleira</Link>, faça o <b>Share all</b> (backup), monte o lote com o <b>160</b> e faça o <b>Import all</b>. Depois volte aqui.</p>
                </div>
              )}
              {desloc !== null && !pcPergunta && <p className="bom-txt"><CircleCheck size={16} aria-hidden="true" /> Troca de preset por MIDI confirmada.</p>}
            </div>
          )}

          {conectado && desloc !== null && (
            <div className="passo-card">
              <h2>Teste do USB Audio (não toque)</h2>
              <p>O app muda o modo para <b>No</b> e depois para <b>Resample</b> e toca um chiado curto. Em No ele não pode voltar; em Resample tem que voltar. Assim fica provado que o MIDI troca o modo sozinho.</p>
              <button className="btn primario" disabled={!!trabalho} onClick={() => rodar('Testando o USB Audio', async () => { setTesteUsb(await testarUsbAudio(ctx())); await midi.usbAudio('nor', 0); })}>Testar (5 s)</button>
              {testeUsb && (
                <ul className="checklist">
                  <Ok sim={!testeUsb.voltaNo}>Em <b>No</b> o chiado {testeUsb.voltaNo ? 'voltou: o CC59 talvez não esteja mudando o modo' : 'não voltou'} (semelhança {testeUsb.forcaNo.toFixed(2)})</Ok>
                  <Ok sim={testeUsb.voltaResample}>Em <b>Resample</b> o chiado {testeUsb.voltaResample ? `voltou, com ${f1(testeUsb.ganhoDb, true)} dB e ${Math.round(testeUsb.latenciaMs)} ms de atraso` : 'não voltou: confira se o 160 é o CALIBRA e o volume da saída MK300'} (semelhança {testeUsb.forcaResample.toFixed(2)})</Ok>
                </ul>
              )}
              {passosOk.conexao && <p className="bom-txt">Tudo certo. Próximo: <button className="link" onClick={() => setAba('calibracao')}>2. Calibração</button>.</p>}
            </div>
          )}
        </section>
      )}

      {aba === 'calibracao' && (
        <section className="medir-secao">
          <div className="passo-card">
            <h2>Calibração (1 min, não toque)</h2>
            <p>No CALIBRA em Resample, o app mede quanto o som do PC chega na pedaleira e volta, e quanto cada valor do <b>USB Rec Vol</b> e do <b>BT&USB VOL</b> muda de verdade (em dB). É o que faltou ontem.</p>
            <button className="btn primario" disabled={!conectado || desloc === null || !!trabalho} onClick={() => rodar('Calibrando', async () => {
              const r = await calibrar(ctx(), testeUsb?.latenciaMs ?? 0);
              const novo: Calibracao = { ...r.cal, pcDeslocamento: desloc ?? 0, passoPresetVol: cal?.passoPresetVol };
              await guardar('calibracao.json', novo);
              await midi!.usbAudio('nor', 0);
              await recarregarSrv();
              if (r.avisos.length) setErro(r.avisos.join(' '));
            })}>Calibrar</button>
            {!conectado && <p className="muted">Conecte primeiro (etapa 1).</p>}
          </div>
          {cal && <ResumoCalibracao cal={cal} />}
        </section>
      )}

      {aba === 'guitarra' && (
        <Guitarra conectado={conectado && desloc !== null} motor={motor} midi={midi} cal={cal} perfil={perfil} trabalho={!!trabalho}
          rodar={rodar} ctx={ctx} di={di} setDi={setDi} aoSalvar={recarregarSrv} />
      )}

      {aba === 'presets' && (
        <MedirPresets conectado={conectado && desloc !== null} cal={cal} perfil={perfil} srv={srv} di={di} setDi={setDi}
          trabalho={!!trabalho} rodar={rodar} ctx={ctx} midi={midi} aoSalvar={recarregarSrv} />
      )}

      {aba === 'resultados' && <Resultados srv={srv} cal={cal} perfil={perfil} presets={arq?.presets ?? []} recarregar={recarregar} />}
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
    if (midi!.modo !== 'dry') await midi!.usbAudio('dry');
    if (midi!.recVol !== recVol) await midi!.usbRecVol(recVol);
  };
  const mudarRecVol = (v: number) => {
    const n = Math.max(0, Math.min(100, v));
    setRecVol(n); setTeste(null);
    if (midi) midi.usbRecVol(n, 0).catch(() => {});
  };

  const testar = () => rodar('Toque forte (acordes e power chords) por 5 s', async () => {
    await midi!.preset(9, desloc, 600);
    await prepararDry();
    const a = await motor!.gravarPor(5, (f) => ctx().progresso?.(f));
    setTeste(avaliarNivel(a));
  });

  const comecarParte = async (i: number) => {
    if (!motor || !midi) return;
    await midi.preset(9, desloc, 400);
    await prepararDry();
    motor.iniciar(); setSeg(0); setGravando(i);
  };
  const pararParte = () => {
    if (!motor || gravando === null) return;
    const a = motor.parar();
    const cortado = fatiar(a, Math.round(0.15 * a.sr), a.canais[0].length);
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
    await midi!.usbAudio('nor', 0);
    await aoSalvar();
  });

  const todas = partes.every(Boolean);
  const vereditoTeste = teste && (teste.processado ? { ok: false, txt: 'Isto não é a guitarra seca: veio com simulação de caixa. O modo Dry não pegou.' }
    : teste.pico > -1 ? { ok: false, txt: 'Estourou. Baixe o Rec Vol.' }
      : teste.pico < -60 ? { ok: false, txt: 'Quase nada chegou. Confira o cabo da guitarra e o volume dela.' }
        : teste.pico < ALVO_DI[0] ? { ok: false, txt: 'Baixo. Suba o Rec Vol.' }
          : teste.pico > ALVO_DI[1] ? { ok: false, txt: 'Um pouco alto. Baixe o Rec Vol.' } : { ok: true, txt: 'Na faixa certa.' });
  const sugestao = teste && !teste.processado && teste.pico > -90 ? sugerirRecVol(cal, recVol, teste.pico) : null;

  return (
    <section className="medir-secao">
      {!conectado && <div className="callout nota"><p>Conecte e confirme o preset 160 na etapa 1.</p></div>}
      {perfil && <ResumoPerfil perfil={perfil} />}

      <div className="passo-card">
        <h2>a. Volume da gravação seca</h2>
        <p>Guitarra com o <b>captador da ponte</b> e o volume dela no <b>máximo</b>. O app põe o USB Audio em <b>Dry</b> sozinho. Toque forte, como no refrão: o pico tem que ficar na faixa verde do medidor (−12 a −4).</p>
        <div className="acoes rec-vol">
          <span>USB Rec Vol: <b>{recVol}</b></span>
          {[-5, -1, 1, 5].map((d) => <button key={d} className="btn pequeno" disabled={!conectado || trabalho} onClick={() => mudarRecVol(recVol + d)}>{d > 0 ? '+' + d : d}</button>)}
          <button className="btn primario" disabled={!conectado || trabalho || gravando !== null} onClick={testar}><Mic size={18} aria-hidden="true" /> Testar (5 s tocando)</button>
        </div>
        {teste && vereditoTeste && (
          <p className={vereditoTeste.ok ? 'bom-txt' : 'aviso-txt'}>
            Pico {f1(teste.pico)} dBFS · {vereditoTeste.txt}
            {!vereditoTeste.ok && sugestao !== null && sugestao !== recVol && <> <button className="btn pequeno" onClick={() => mudarRecVol(sugestao)}>Usar Rec Vol {sugestao}</button> e teste de novo.</>}
          </p>
        )}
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
                  {av.processado ? ' · não é a guitarra seca (o Dry não pegou): regrave' : av.pico > -1 ? ' · estourou: baixe o Rec Vol e regrave' : av.segundos < 4 ? ' · ficou curto' : ' · ok'}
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
        {b && <p className={b.valido ? 'bom-txt' : 'aviso-txt'}>CALIBRA − seco: {f1(b.B, true)} dB ({b.pares} trechos, variação {f1(b.espalhamento)} dB)</p>}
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
  rodar: (t: string, f: () => Promise<void>) => Promise<void>; ctx: (e?: Partial<Ctx>) => Ctx; midi: Midi | null; aoSalvar: () => Promise<void>;
}

function MedirPresets({ conectado, cal, perfil, srv, di, setDi, trabalho, rodar, ctx, midi, aoSalvar }: PropsPresets) {
  const { arq } = useDados();
  const [slotsTxt, setSlotsTxt] = useState('1-41');
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [atual, setAtual] = useState<number | null>(null);
  const [cpv, setCpv] = useState<{ v40?: number; v60?: number }>({});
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
    setSessao(s);
    let rv = cal!.recVolReamp;
    const fazer = slots.filter((x) => refazer || !s.medidas[x]);
    try {
      for (let i = 0; i < fazer.length; i++) {
        const slot = fazer[i], nome = nomes.get(slot) ?? '?';
        setAtual(slot);
        const c = ctx({ progresso: (f) => ctx().progresso?.((i + f) / fazer.length, `Preset ${pad3(slot)} ${nome} (${i + 1} de ${fazer.length})`) });
        const r = await medirPreset(c, slot, nome, reamp, cal!, rv);
        rv = r.recVol;
        s.medidas[slot] = r.medida;
        await guardar(`sessoes/${s.data}/${pad3(slot)}.wav`, wavPcm16(r.audio));
        await guardar(`sessoes/${s.data}/medidas.json`, s);
        setSessao({ ...s, medidas: { ...s.medidas } });
      }
      const an = analisar(Object.values(s.medidas), arq?.presets ?? [], cal!.passoPresetVol);
      await guardar(`sessoes/${s.data}/relatorio.md`, relatorio(s, an, cal, perfil));
    } finally {
      setAtual(null);
      await midi!.usbAudio('nor', 0).catch(() => {});
      await midi!.usbRecVol(50, 0).catch(() => {});
      await aoSalvar();
    }
  });

  const medirVol = (vol: 40 | 60) => rodar(`Medindo o 013 com Preset Vol ${vol}`, async () => {
    const audioDi = await carregarDi();
    const { audio: reamp } = prepararReamp(audioDi, perfil!.ganhoReamp);
    const r = await medirPreset(ctx(), 13, nomes.get(13) ?? '', reamp, cal!, cal!.recVolReamp, false);
    const n = { ...cpv, ['v' + vol]: r.medida.lufsNorm };
    setCpv(n);
    if (n.v40 !== undefined && n.v60 !== undefined) {
      await guardar('calibracao.json', { ...cal!, passoPresetVol: +((n.v60 - n.v40) / 20).toFixed(4) });
      await aoSalvar();
    }
    await midi!.usbAudio('nor', 0);
  });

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
          {trabalho && <span className="muted"><Pause size={14} aria-hidden="true" /> "Parar" lá em cima pausa; o que já foi medido fica salvo.</span>}
        </div>
      </div>

      {medidas.length > 0 && (
        <div className="tabela-rolar"><table className="tabela-medir">
          <caption>Sessão {sessao!.data}{!sessao!.nivelCompleto && ' · re-amp abaixo do nível da guitarra (pesados aproximados)'}</caption>
          <thead><tr><th scope="col">Slot</th><th scope="col">Nome</th><th scope="col">LUFS</th><th scope="col">Pico</th>{FAIXA_LISTA.map((f) => <th key={f} scope="col">{NOMES_FAIXAS[f]}</th>)}<th scope="col">Aviso</th></tr></thead>
          <tbody>
            {medidas.map((m) => (
              <tr key={m.slot} className={atual === m.slot ? 'atual' : ''}>
                <td>{pad3(m.slot)}</td><td>{m.nome}</td><td><b>{f1(m.lufsNorm)}</b></td><td>{f1(m.pico)}</td>
                {FAIXA_LISTA.map((f) => <td key={f}>{f1(m.faixas[f])}</td>)}
                <td className="aviso-txt">{m.aviso}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}

      <div className="passo-card">
        <h2>Opcional: quanto vale o Preset Vol (2 min)</h2>
        <p>Para a sugestão sair em número de Preset Vol. Na pedaleira, abra o <b>013</b>, mude o <b>Preset Vol para 40</b> (sem salvar) e clique no primeiro botão. Depois mude para <b>60</b> e clique no segundo. No fim, troque de preset sem salvar.</p>
        <div className="acoes">
          <button className="btn" disabled={!pronto || trabalho} onClick={() => medirVol(40)}>Medir com Preset Vol 40 {cpv.v40 !== undefined && `(${f1(cpv.v40)} LUFS)`}</button>
          <button className="btn" disabled={!pronto || trabalho} onClick={() => medirVol(60)}>Medir com Preset Vol 60 {cpv.v60 !== undefined && `(${f1(cpv.v60)} LUFS)`}</button>
          {cal?.passoPresetVol && <span className="bom-txt">{cal.passoPresetVol.toFixed(3)} dB por passo</span>}
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ resultados
function Resultados({ srv, cal, perfil, presets, recarregar }: { srv: EstadoMedicao | null; cal: Calibracao | null; perfil: PerfilGuitarra | null; presets: import('../../shared/tipos').Preset[]; recarregar: () => void }) {
  const lista = (srv?.sessoes ?? []).filter((s) => s.medidas);
  const [nome, setNome] = useState<string>('');
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [marcados, setMarcados] = useState<Set<number>>(new Set());
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (!nome && lista.length) setNome(lista[0].nome); }, [lista, nome]);
  useEffect(() => { if (nome) lerSessao(nome).then(setSessao); }, [nome]);
  const an = useMemo(() => (sessao ? analisar(Object.values(sessao.medidas) as MedidaPreset[], presets, cal?.passoPresetVol) : null), [sessao, presets, cal]);
  useEffect(() => { if (an) setMarcados(new Set(an.linhas.filter((l) => l.sugestaoVol !== undefined).map((l) => l.slot))); }, [an]);

  if (!lista.length) return <section className="medir-secao"><div className="callout nota"><p>Nenhuma sessão medida ainda (etapa 4).</p></div></section>;

  const aplicar = async () => {
    const mudancas = an!.linhas.filter((l) => marcados.has(l.slot) && l.sugestaoVol !== undefined).map((l) => ({ slot: l.slot, vol: l.sugestaoVol! }));
    const r = await fetch('/api/presets/volumes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mudancas }) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? `Preset Vol mudado em ${mudancas.length} presets (com backup). Falta passar para a pedaleira: Pedaleira → lote → Import all.` : j.erro || 'Falhou.');
    if (r.ok) recarregar();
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
      {an && sessao && <>
        <p>Régua: <b>{f1(an.alvo)} LUFS</b> (cleans de fábrica 1 e 5). Solos miram +2 dB. Dentro de ±1 dB está bom.{!sessao.nivelCompleto && ' ⚠ O re-amp ficou abaixo do nível da guitarra: o volume dos pesados é aproximado.'}</p>
        <div className="tabela-rolar"><table className="tabela-medir">
          <caption>Volume</caption>
          <thead><tr><th scope="col">Aplicar</th><th scope="col">Slot</th><th scope="col">Nome</th><th scope="col">Família</th><th scope="col">LUFS</th><th scope="col">Alvo</th><th scope="col">Diferença</th><th scope="col">Sugestão</th></tr></thead>
          <tbody>
            {an.linhas.map((l) => (
              <tr key={l.slot}>
                <td>{l.sugestaoVol !== undefined && <input type="checkbox" aria-label={'Aplicar no ' + pad3(l.slot)} checked={marcados.has(l.slot)} onChange={(e) => { const n = new Set(marcados); if (e.target.checked) n.add(l.slot); else n.delete(l.slot); setMarcados(n); }} />}</td>
                <td>{pad3(l.slot)}</td><td>{l.nome}</td><td>{l.familia}{l.papel === 'solo' && ' (solo)'}</td>
                <td>{f1(l.lufs)}</td><td>{f1(l.alvo)}</td>
                <td className={Math.abs(l.dif) > 1 ? 'aviso-txt' : 'bom-txt'}>{f1(l.dif, true)}</td>
                <td>{l.slot <= 8 ? <span className="muted">fábrica (régua)</span> : l.sugestao || '✔'}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <div className="acoes"><button className="btn primario" disabled={!marcados.size} onClick={aplicar}>Aplicar Preset Vol nos {marcados.size} marcados</button></div>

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
