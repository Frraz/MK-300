// Pedaleira: do app para a pedaleira em 3 passos (backup → escolher → montar o arquivo completo)
// e o caminho de volta (ler o que está na pedaleira e trazer para a ficha).
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FileStack, ShieldCheck, TriangleAlert, CircleCheck, Ban, RefreshCw, ArrowDownToLine, Download, CircleDot, CircleDashed, ChevronDown, Archive } from 'lucide-react';
import type { Preset } from '../../shared/tipos';
import { bancoDe, faixaSlots, pad3, plural } from '../../shared/formato';
import { aplicarDiferencas, SLOTS, type Aviso, type Diferenca, type PresetLido } from '../../shared/dzh-mapa';
import { pedir, useDados } from '../dados';
import { Carregando, ErroTentar, MiniCadeia, useConfirmar } from '../componentes/Pecas';
import { corLed, haQuanto, naPedaleira, situacaoDe, type NaPedaleira } from '../util';

interface Previa { slot: number; nome: string; bloqueado: boolean; avisos: Aviso[] }
interface Backup { arquivo: string; data: string; quando: string; rotulo: string; tamanho: number }
interface ItemArquivo { arquivo: string; tipo: 'backup' | 'amostra' | 'gerado'; rotulo: string }
interface Arquivos { backups: Backup[]; itens: ItemArquivo[]; sobrando?: number; fabrica?: boolean }
interface ItemLido { slot: number | null; lido: PresetLido; diferencas: Diferenca[] | null }
interface Analise { tipo: 'avulso' | 'completo'; itens: ItemLido[]; erro?: string }
interface ResultadoLote {
  ok: boolean; erro?: string; arquivo?: string; mudam?: { slot: number; nome: string }[]; iguais?: number; backup?: string;
  bloqueados?: { slot: number; nome: string; avisos: Aviso[] }[];
}

/** Avisos que valem para todo preset gerado: ficam como já estão na pedaleira (o app não grava). */
const MANUAL = /^(Pedal 2|FS)/;
/** "Confira" que aparece em quase todo preset (mesma causa): mostrado uma vez, acima da lista, e não em cada linha. */
const GERAL = /^Pedal 1 B$/;
const baixarUrl = (rel: string) => '/api/dzh/baixar?arquivo=' + encodeURIComponent(rel);
const nomeArquivo = (rel: string) => rel.split('/').pop() ?? rel;

export function Pedaleira() {
  const { arq, porSlot } = useDados();
  const [arquivos, setArquivos] = useState<Arquivos | null>(null);
  const [previa, setPrevia] = useState<Previa[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [leitura, setLeitura] = useState<{ arquivo: string; itens: ItemLido[]; erro?: string } | null>(null);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [lote, setLote] = useState<ResultadoLote | null>(null);

  const carregar = useCallback(() => {
    setErro(null);
    Promise.all([pedir<Arquivos>('/api/dzh/arquivos'), pedir<{ presets: Previa[] }>('/api/dzh/previa')]).then(([a, p]) => {
      if (!a.ok || !p.ok) { setErro(a.erro || p.erro || 'Não consegui ler a pasta dos arquivos da pedaleira.'); return; }
      setArquivos(a); setPrevia(p.presets);
    });
  }, []);
  useEffect(carregar, [carregar, arq]);

  const backups = arquivos?.backups ?? [];
  // o backup em uso é sempre o atual (o mais novo); a pasta guarda só ele
  const bk = backups[0];

  // lê o backup em uso para mostrar o que já está na pedaleira
  useEffect(() => {
    if (!bk) { setLeitura(null); return; }
    let vivo = true;
    setLeitura((l) => (l?.arquivo === bk.arquivo ? l : null));
    pedir<Analise>('/api/dzh/ler?arquivo=' + encodeURIComponent(bk.arquivo)).then((r) => {
      if (vivo) setLeitura({ arquivo: bk.arquivo, itens: r.ok && !r.erro ? r.itens : [], erro: r.ok ? r.erro : r.erro ?? 'Não consegui ler o backup.' });
    });
    return () => { vivo = false; };
  }, [bk, arq]);

  const naPed = useMemo(() => {
    const m = new Map<number, NaPedaleira>();
    for (const it of leitura?.itens ?? []) {
      const ficha = it.slot ? porSlot.get(it.slot) : undefined;
      if (ficha && it.slot) m.set(it.slot, naPedaleira(ficha, it.lido, it.diferencas));
    }
    return m;
  }, [leitura, porSlot]);

  return (
    <div className="pagina pedaleira">
      <header className="cabeca">
        <div>
          <h1>Pedaleira</h1>
          <p>Leve os presets do app para a pedaleira em 3 passos, pelo M-EFCS (celular ou PC). No fim da página, o caminho de volta: ler o que está na pedaleira e trazer para a ficha.</p>
        </div>
        <button type="button" className="btn" onClick={carregar}><RefreshCw size={18} aria-hidden="true" /> Atualizar</button>
      </header>
      {erro && <ErroTentar msg={erro} onTentar={carregar} />}
      <ComoImportar />
      {!arquivos || !previa ? (!erro && <Carregando texto="Conferindo os presets e os backups…" />) : (
        <>
          <PassoBackup bk={bk} sobrando={arquivos.sobrando ?? 0} fabrica={!!arquivos.fabrica} />
          {/* o bloco envolve a lista e o passo 3: assim a barra da seleção fica presa embaixo da tela enquanto se rola a lista */}
          <div className="ped-fluxo">
            <PassoEscolher previa={previa} bk={bk} naPed={naPed} lendo={!!bk && !leitura} erroLeitura={leitura?.erro} sel={sel} setSel={setSel} />
            <PassoMontar bk={bk} sel={sel} setSel={setSel} lote={lote} setLote={setLote} aoMontar={carregar} />
          </div>
        </>
      )}
      <Ler itens={arquivos?.itens ?? []} aoGuardar={() => { carregar(); document.getElementById('p1-t')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} />
    </div>
  );
}

function ComoImportar() {
  return (
    <details className="ped-como">
      <summary><ChevronDown size={18} aria-hidden="true" /> Como o M-EFCS importa (leia uma vez)</summary>
      <div className="ped-como-grade">
        <div>
          <h3>Um preset</h3>
          <ol>
            <li>Na pedaleira, vá até o <b>slot de destino</b>.</li>
            <li>No M-EFCS: <b>Import current preset</b> e escolha o arquivo do <b>Baixar .dzh</b> deste preset.</li>
            <li>Confira na tela e <b>salve</b>. Só esse slot muda.</li>
          </ol>
        </div>
        <div>
          <h3>Vários de uma vez (arquivo completo)</h3>
          <ol>
            <li>No M-EFCS: <b>Share all presets</b> logo antes, e guarde o arquivo no app (em <b>Ler o que está na pedaleira</b> › Guardar como backup atual).</li>
            <li>Aqui: marque os presets e <b>Montar arquivo completo</b>.</li>
            <li>No M-EFCS: <b>Import all presets</b> com o arquivo montado.</li>
          </ol>
        </div>
      </div>
      <p className="dica">
        O M-EFCS só importa <b>um preset</b> ou <b>todos</b>. O arquivo completo é uma cópia do seu backup com só os slots marcados trocados:
        <b> o que você mudou na pedaleira depois do backup volta ao que era</b>. O app grava os blocos, o LED, o Pan, os knobs, o CtrlA/CtrlB e o Pedal 1;
        o FS1/FS2 e o Pedal 2 ficam como já estão. Deu errado? <b>Import all presets</b> com o backup devolve a pedaleira exatamente como estava.
      </p>
    </details>
  );
}

// ------------------------------------------------------------------ passo 1
function PassoBackup({ bk, sobrando, fabrica }: { bk?: Backup; sobrando: number; fabrica: boolean }) {
  const quanto = bk ? haQuanto(bk.data) : '';
  return (
    <section className="ped-passo" aria-labelledby="p1-t">
      <h2 id="p1-t" className="titulo-secao"><span className="passo-n" aria-hidden="true">1</span> Backup da pedaleira</h2>
      {!bk ? (
        <div className="prob aviso">
          <TriangleAlert size={18} aria-hidden="true" />
          <p>Nenhum backup ainda. No M-EFCS, toque em <b>Share all presets</b>, abra o arquivo em <b>Ler o que está na pedaleira</b> (abaixo) e clique em <b>Guardar como backup atual</b>.</p>
        </div>
      ) : (
        <div className={'ped-backup' + (quanto === 'hoje' ? ' em-dia' : ' velho')}>
          <Archive size={28} aria-hidden="true" className="pb-icone" />
          <div className="pb-txt">
            <p className="pb-titulo">{bk.rotulo} <span className="pb-quanto">{quanto}</span></p>
            <p className="muted">É a pedaleira como estava nessa hora. Os presets que você não marcar ficam exatamente assim.</p>
            {quanto !== 'hoje' && (
              <p className="pb-alerta"><TriangleAlert size={16} aria-hidden="true" /> Este backup não é de hoje. Mudou ou importou algo na pedaleira depois dele? Faça um <b>Share all</b> novo antes, senão essa mudança se perde.</p>
            )}
            <small className="muted" translate="no">Arquivo: {nomeArquivo(bk.arquivo)}</small>
          </div>
        </div>
      )}
      {sobrando > 0 && (
        <p className="prob aviso" role="status"><TriangleAlert size={18} aria-hidden="true" /> Há {plural(sobrando, 'backup antigo', 'backups antigos')} na pasta <code>dzh/backup</code>. O app usa o mais novo. Guarde o próximo Share all pelo app (em <b>Ler o que está na pedaleira</b>, abaixo) e os antigos vão para a lixeira.</p>
      )}
      <p className="muted ped-guarda">
        O app guarda só o backup atual: quando você guarda um Share all novo, o anterior vai para a lixeira.
        {fabrica && <> Os presets de fábrica ficam sempre no app: <a href="/api/dzh/fabrica" download>baixar a fábrica (MK300-fabrica-AM4.adzh)</a> para guardar onde quiser. ❓ Ainda não testamos o <b>Import all</b> com esse arquivo.</>}
      </p>
    </section>
  );
}

// ------------------------------------------------------------------ passo 2
function PassoEscolher({ previa, bk, naPed, lendo, erroLeitura, sel, setSel }: {
  previa: Previa[]; bk?: Backup; naPed: Map<number, NaPedaleira>; lendo: boolean; erroLeitura?: string;
  sel: Set<number>; setSel: (f: (s: Set<number>) => Set<number>) => void;
}) {
  const { arq, porSlot, estado, mudarEstado } = useDados();
  const [aberto, setAberto] = useState<number | null>(null);
  const prontos = previa.filter((p) => !p.bloqueado);
  const naoIguais = prontos.filter((p) => naPed.get(p.slot)?.tipo !== 'igual');
  const bloqueados = previa.length - prontos.length;
  const bancos = [...new Set(previa.map((p) => bancoDe(p.slot)))];
  // presets já iguais na pedaleira que ainda constam como "a montar": sugestão, só com o clique
  const iguaisAMontar = prontos.filter((p) => naPed.get(p.slot)?.tipo === 'igual' && situacaoDe(estado, porSlot.get(p.slot)!) === 'montar').map((p) => p.slot);

  const marcar = (slots: number[], ok: boolean) => setSel((s) => { const n = new Set(s); for (const x of slots) if (ok) n.add(x); else n.delete(x); return n; });

  return (
    <section className="ped-passo" aria-labelledby="p2-t">
      <h2 id="p2-t" className="titulo-secao"><span className="passo-n" aria-hidden="true">2</span> Escolher os presets</h2>
      <p className="muted">
        {bloqueados ? `${prontos.length} de ${plural(previa.length, 'preset')} podem ser gerados; ${plural(bloqueados, 'está bloqueado', 'estão bloqueados')} (veja o motivo na linha).` : `Todos os ${previa.length} presets podem ser gerados.`}
        {bk && ' A coluna “Na pedaleira” compara cada um com o backup do passo 1.'}
      </p>
      {prontos.some((p) => p.avisos.some((a) => GERAL.test(a.onde))) && (
        <p className="dica ped-geral">Em todos: depois de importar, pise na ponta do pedal e veja se o <b>Pedal 1 B</b> virou o wah (ou o que a ficha diz). A posição dele no arquivo foi vista só numa exportação.</p>
      )}
      {erroLeitura && <p className="prob aviso" role="status"><TriangleAlert size={18} aria-hidden="true" /> Não consegui ler o backup: {erroLeitura}</p>}

      {iguaisAMontar.length > 0 && (
        <div className="ped-sugestao" role="status">
          <CircleCheck size={20} aria-hidden="true" />
          <p>{iguaisAMontar.length === 1 ? 'O preset' : `Os ${iguaisAMontar.length} presets`} <b translate="no">{faixaSlots(iguaisAMontar)}</b> já {iguaisAMontar.length === 1 ? 'está igual' : 'estão iguais'} na pedaleira, mas ainda {iguaisAMontar.length === 1 ? 'consta' : 'constam'} como “A montar”.</p>
          <button type="button" className="btn" onClick={() => mudarEstado((e) => ({ ...e, situacao: { ...e.situacao, ...Object.fromEntries(iguaisAMontar.map((s) => [s, 'montado' as const])) } }))}>
            Marcar como montado{iguaisAMontar.length > 1 ? 's' : ''}
          </button>
        </div>
      )}

      <div className="ped-atalhos" role="group" aria-label="Marcar vários">
        <button type="button" className="btn" onClick={() => marcar(prontos.map((p) => p.slot), true)}>Marcar todos ({prontos.length})</button>
        {bk && naoIguais.length > 0 && naoIguais.length < prontos.length && (
          <button type="button" className="btn" onClick={() => { setSel(() => new Set(naoIguais.map((p) => p.slot))); }}>Só os que não estão iguais ({naoIguais.length})</button>
        )}
        {sel.size > 0 && <button type="button" className="btn" onClick={() => setSel(() => new Set())}>Limpar</button>}
      </div>

      <div className="ped-lista">
        <div className="pl-cab" aria-hidden="true"><span /><span>Preset</span><span>Arquivo</span><span>Na pedaleira</span><span /></div>
        {bancos.map((b) => {
          const doBanco = previa.filter((p) => bancoDe(p.slot) === b);
          const marcaveis = doBanco.filter((p) => !p.bloqueado).map((p) => p.slot);
          const todos = marcaveis.length > 0 && marcaveis.every((s) => sel.has(s));
          return (
            <Fragment key={b}>
              <div className="pl-banco">
                <input type="checkbox" name={'banco-' + b} aria-label={`Marcar o banco ${b} inteiro`} checked={todos} disabled={!marcaveis.length} onChange={(e) => marcar(marcaveis, e.target.checked)} />
                <span>Banco {b} · {arq?.bancos[String(b)]?.titulo ?? 'Livre'}</span>
              </div>
              {doBanco.map((p) => (
                <Linha key={p.slot} p={p} ficha={porSlot.get(p.slot)} np={naPed.get(p.slot)} lendo={lendo} temBackup={!!bk}
                  marcado={sel.has(p.slot)} onMarcar={(ok) => marcar([p.slot], ok)} aberto={aberto === p.slot} onAbrir={() => setAberto(aberto === p.slot ? null : p.slot)} />
              ))}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

function Linha({ p, ficha, np, lendo, temBackup, marcado, onMarcar, aberto, onAbrir }: {
  p: Previa; ficha?: Preset; np?: NaPedaleira; lendo: boolean; temBackup: boolean; marcado: boolean; onMarcar: (ok: boolean) => void; aberto: boolean; onAbrir: () => void;
}) {
  const falta = p.avisos.filter((a) => a.nivel === 'falta');
  const confira = p.avisos.filter((a) => a.nivel === 'confira' && !MANUAL.test(a.onde) && !GERAL.test(a.onde));
  const temDetalhe = falta.length > 0 || confira.length > 0 || np?.tipo === 'diferente';
  const idDet = 'det-' + p.slot;
  return (
    <div className={'pl-linha' + (p.bloqueado ? ' bloq' : '') + (marcado ? ' marcada' : '')} id={'ped-' + p.slot}>
      <input type="checkbox" name={'sel-' + p.slot} aria-label={`Incluir ${pad3(p.slot)} ${p.nome} no arquivo completo`}
        disabled={p.bloqueado} checked={marcado} onChange={(e) => onMarcar(e.target.checked)} />
      <div className="pl-preset">
        <Link to={'/presets/' + pad3(p.slot)} translate="no">
          <span className="pl-led" style={{ background: ficha ? corLed(ficha.led) : undefined }} aria-hidden="true" />
          {pad3(p.slot)} {p.nome}
        </Link>
        {ficha && <MiniCadeia p={ficha} />}
      </div>
      <div className="pl-arquivo">
        <span className={'ped-estado ' + (p.bloqueado ? 'ruim' : 'bom')}>
          {p.bloqueado ? <Ban size={16} aria-hidden="true" /> : <CircleCheck size={16} aria-hidden="true" />}
          {p.bloqueado ? `Bloqueado: ${falta[0]?.onde}` : 'Pronto'}
        </span>
        {confira.length > 0 && <small className="muted">{plural(confira.length, 'item', 'itens')} para conferir</small>}
      </div>
      <div className="pl-ped">{temBackup && <EstadoNaPedaleira np={np} lendo={lendo} />}</div>
      <div className="pl-acoes">
        {temDetalhe && (
          <button type="button" className="btn pequeno" aria-expanded={aberto} aria-controls={idDet} onClick={onAbrir}>
            {aberto ? 'Fechar' : 'Detalhes'}
          </button>
        )}
        {!p.bloqueado && <a className="btn pequeno" href={'/api/dzh/preset/' + p.slot} download aria-label={`Baixar .dzh de ${pad3(p.slot)} ${p.nome}`}><Download size={16} aria-hidden="true" /> .dzh</a>}
      </div>
      {aberto && (
        <div className="pl-detalhe" id={idDet}>
          {(falta.length > 0 || confira.length > 0) && (
            <>
              <h4>Para conferir na tela depois de importar</h4>
              <ul className="ped-avisos">
                {[...falta, ...confira].map((a, i) => <li key={i} className={'prob ' + (a.nivel === 'falta' ? 'erro' : 'aviso')}><b>{a.onde}:</b> {a.texto}</li>)}
              </ul>
            </>
          )}
          {np?.tipo === 'diferente' && (
            <>
              <h4>O que está diferente na pedaleira</h4>
              <ul className="pl-difs">
                {np.diferencas.map((d) => <li key={d.chave}><b>{d.onde}:</b> na pedaleira <span translate="no">{d.pedaleira}</span> · na ficha <span translate="no">{d.ficha}</span></li>)}
              </ul>
              <p className="dica">Para trazer algum desses valores para a ficha, use “Ler da pedaleira” no fim da página.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function EstadoNaPedaleira({ np, lendo }: { np?: NaPedaleira; lendo: boolean }) {
  if (lendo) return <span className="na-ped lendo">lendo o backup…</span>;
  if (!np) return <span className="na-ped">—</span>;
  if (np.tipo === 'igual') return <span className="na-ped igual"><CircleCheck size={16} aria-hidden="true" /> Igual à ficha</span>;
  if (np.tipo === 'diferente') return <span className="na-ped diferente"><CircleDot size={16} aria-hidden="true" /> Diferente ({plural(np.n, 'ajuste')})</span>;
  return <span className="na-ped outro"><CircleDashed size={16} aria-hidden="true" /> Ainda não importado <small translate="no">lá está “{np.nome}”</small></span>;
}

// ------------------------------------------------------------------ passo 3
function PassoMontar({ bk, sel, setSel, lote, setLote, aoMontar }: {
  bk?: Backup; sel: Set<number>; setSel: (f: (s: Set<number>) => Set<number>) => void; lote: ResultadoLote | null; setLote: (r: ResultadoLote | null) => void; aoMontar: () => void;
}) {
  const [gerando, setGerando] = useState(false);
  const [confirmar, dialogo] = useConfirmar();
  const slots = [...sel].sort((a, b) => a - b);

  async function montar() {
    if (!bk || !slots.length) return;
    const ok = await confirmar({
      titulo: 'Montar o arquivo completo?',
      texto: (
        <>
          <p>Base: <b>{bk.rotulo}</b>. Mudam só os slots <b translate="no">{faixaSlots(slots)}</b>; os outros {SLOTS - slots.length} ficam exatamente como no backup.</p>
          <p className="muted">Tudo o que você mudou ou importou na pedaleira depois desse backup volta ao que era.</p>
        </>
      ),
      sim: 'Montar arquivo completo',
    });
    if (!ok) return;
    setGerando(true);
    const r = await pedir<ResultadoLote>('/api/dzh/lote', { method: 'POST', body: JSON.stringify({ backup: bk.arquivo, slots }) });
    setGerando(false);
    setLote(r);
    if (r.ok) { aoMontar(); window.setTimeout(() => document.getElementById('p3-t')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
  }

  return (
    <>
      {dialogo}
      {sel.size > 0 && (
        <div className="ped-barra" role="region" aria-label="Seleção para o arquivo completo">
          <p><b>{plural(sel.size, 'preset marcado', 'presets marcados')}</b> <span className="muted">· slots <span translate="no">{faixaSlots(slots)}</span> · os outros {SLOTS - sel.size} ficam como no backup</span></p>
          <button type="button" className="btn" onClick={() => setSel(() => new Set())}>Limpar</button>
          <button type="button" className="btn primario" disabled={!bk || gerando} onClick={montar}>
            <FileStack size={18} aria-hidden="true" /> {gerando ? 'Montando…' : 'Montar arquivo completo'}
          </button>
        </div>
      )}
    <section className="ped-passo" aria-labelledby="p3-t">
      <h2 id="p3-t" className="titulo-secao"><span className="passo-n" aria-hidden="true">3</span> Montar o arquivo e importar</h2>
      {!lote && (
        <p className="muted">
          {!bk ? 'Falta o backup do passo 1.' : sel.size ? 'Confira a seleção na barra acima e clique em Montar arquivo completo.' : 'Marque os presets no passo 2: aparece uma barra com o botão Montar arquivo completo.'}
        </p>
      )}
      {lote && (lote.ok ? (
        <div className="ped-resultado" role="status">
          <p><ShieldCheck size={20} aria-hidden="true" /> <b>Conferido.</b> Mudam {lote.mudam!.length} slots; os outros {lote.iguais} estão idênticos ao backup, byte a byte.</p>
          <ul>{lote.mudam!.map((m) => <li key={m.slot} translate="no">{pad3(m.slot)} {m.nome}</li>)}</ul>
          <p><a className="btn primario" href={baixarUrl(lote.arquivo!)} download><ArrowDownToLine size={18} aria-hidden="true" /> Baixar o arquivo completo</a></p>
          <ol className="ped-depois">
            <li>No M-EFCS: <b>Import all presets</b> com este arquivo (<span translate="no">{nomeArquivo(lote.arquivo!)}</span>).</li>
            <li>Confira na tela os itens marcados “para conferir”.</li>
            <li>Faça um <b>Share all</b> novo e clique em <b>Atualizar</b>: a coluna “Na pedaleira” deve mostrar “Igual à ficha”.</li>
          </ol>
          <p className="dica">O app guarda só o último arquivo montado (<code>dzh/gerados</code>); montar outro substitui este. Primeira vez? Teste antes com um preset só.</p>
        </div>
      ) : (
        <div className="prob erro" role="alert">
          <TriangleAlert size={18} aria-hidden="true" />
          <div>
            <p>{lote.erro}</p>
            {lote.bloqueados && <ul>{lote.bloqueados.map((b) => <li key={b.slot}>{pad3(b.slot)} {b.nome}: {b.avisos.filter((a) => a.nivel === 'falta').map((a) => a.onde).join(', ')}</li>)}</ul>}
          </div>
        </div>
      ))}
    </section>
    </>
  );
}

// ------------------------------------------------------------------ ler
const GRUPOS: [ItemArquivo['tipo'], string][] = [['backup', 'Backups (Share all)'], ['amostra', 'Exportados da pedaleira'], ['gerado', 'Gerados pelo app']];

function Ler({ itens, aoGuardar }: { itens: ItemArquivo[]; aoGuardar: () => void }) {
  const [escolhido, setEscolhido] = useState('');
  const [analise, setAnalise] = useState<(Analise & { ok: boolean }) | null>(null);
  const [lendo, setLendo] = useState(false);
  const [enviado, setEnviado] = useState<string | null>(null); // base64 do arquivo enviado (para guardar como backup)
  const [guardado, setGuardado] = useState<{ ok: boolean; texto: string } | null>(null);

  async function lerDaPasta(rel: string) {
    setEscolhido(rel); setEnviado(null); setGuardado(null); if (!rel) { setAnalise(null); return; }
    setLendo(true);
    setAnalise(await pedir<Analise>('/api/dzh/ler?arquivo=' + encodeURIComponent(rel)));
    setLendo(false);
  }
  async function lerEnviado(f: File | undefined) {
    if (!f) return;
    setEscolhido(''); setLendo(true); setGuardado(null);
    const buf = new Uint8Array(await f.arrayBuffer());
    let bin = ''; for (const b of buf) bin += String.fromCharCode(b);
    const base64 = btoa(bin);
    setEnviado(base64);
    setAnalise(await pedir<Analise>('/api/dzh/ler', { method: 'POST', body: JSON.stringify({ nome: f.name, base64 }) }));
    setLendo(false);
  }

  async function guardar() {
    if (!enviado) return;
    const r = await pedir<{ rotulo: string; jaExistia: boolean }>('/api/dzh/backup', { method: 'POST', body: JSON.stringify({ base64: enviado }) });
    if (!r.ok) { setGuardado({ ok: false, texto: r.erro ?? 'Não consegui guardar o backup.' }); return; }
    setGuardado({ ok: true, texto: r.jaExistia ? 'Este arquivo já estava guardado: ' + r.rotulo + '. Ele passou a ser o backup em uso.' : 'Guardado como ' + r.rotulo + '. A lista lá em cima agora compara com ele; o backup anterior foi para a lixeira.' });
    aoGuardar();
  }

  return (
    <section className="ped-passo ped-ler" aria-labelledby="ler-t">
      <h2 id="ler-t" className="titulo-secao">Ler da pedaleira e comparar com a ficha</h2>
      <p className="muted">Abra um backup ou um preset exportado (Share current preset) para ver, valor por valor, o que mudou e trazer para a ficha o que você ajustou tocando.</p>
      <div className="campos">
        <label className="campo">
          <span>Arquivo guardado no app</span>
          <select name="arquivo" value={escolhido} onChange={(e) => lerDaPasta(e.target.value)}>
            <option value="">Escolha…</option>
            {GRUPOS.map(([tipo, titulo]) => {
              const l = itens.filter((i) => i.tipo === tipo);
              return l.length ? <optgroup key={tipo} label={titulo}>{l.map((i) => <option key={i.arquivo} value={i.arquivo}>{i.rotulo}</option>)}</optgroup> : null;
            })}
          </select>
        </label>
        <label className="campo">
          <span>Ou envie um arquivo (.dzh ou .adzh)</span>
          <span className="btn"><Upload size={18} aria-hidden="true" /> Escolher arquivo
            <input type="file" accept=".dzh,.adzh" className="sr" onChange={(e) => lerEnviado(e.target.files?.[0])} />
          </span>
        </label>
      </div>
      {lendo && <Carregando texto="Lendo…" />}
      {analise && !lendo && (!analise.ok || analise.erro ? <ErroTentar msg={analise.erro ?? 'Não consegui ler este arquivo.'} /> : (
        <>
          {analise.tipo === 'completo' && enviado && (
            <div className="ped-guardar">
              <p><b>É um Share all.</b> Guarde-o como backup atual para a lista dos passos 1 e 2 mostrar o que está na pedaleira agora.</p>
              {guardado ? <p className={guardado.ok ? 'bom-txt' : 'aviso-txt'} role="status">{guardado.texto}</p>
                : <button type="button" className="btn primario" onClick={guardar}><Archive size={18} aria-hidden="true" /> Guardar como backup atual</button>}
            </div>
          )}
          <Resultado analise={analise} />
        </>
      ))}
    </section>
  );
}

function Resultado({ analise }: { analise: Analise & { ok?: boolean } }) {
  const { porSlot } = useDados();
  if (analise.tipo === 'avulso') return <ItemComparado it={analise.itens[0]} />;
  const comFicha = analise.itens.filter((i) => i.slot && porSlot.get(i.slot) && porSlot.get(i.slot)!.categoria !== 'fabrica');
  const estado = (i: ItemLido) => naPedaleira(porSlot.get(i.slot!)!, i.lido, i.diferencas);
  const outro = comFicha.filter((i) => estado(i).tipo === 'outro');
  const mesmos = comFicha.filter((i) => !outro.includes(i));
  const iguais = mesmos.filter((i) => estado(i).tipo === 'igual').length;
  return (
    <div>
      <p className="muted">
        Backup completo: {SLOTS} slots. {plural(mesmos.length, 'preset seu está', 'presets seus estão')} na pedaleira ({iguais} iguais à ficha).
        {outro.length > 0 && <> Ainda não importados: {outro.map((i) => `${pad3(i.slot!)} (lá está “${i.lido.nome}”)`).join(', ')}.</>}
      </p>
      {mesmos.map((it) => <ItemComparado key={it.slot} it={it} fechado={!!it.diferencas && !it.diferencas.length} />)}
    </div>
  );
}

function ItemComparado({ it, fechado }: { it: ItemLido; fechado?: boolean }) {
  const { porSlot, salvarPreset } = useDados();
  const ficha: Preset | undefined = it.slot ? porSlot.get(it.slot) : undefined;
  const difs = it.diferencas ?? [];
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<string | null>(null);
  const titulo = `${it.slot ? pad3(it.slot) + ' ' : ''}${it.lido.nome}`;

  async function trazer() {
    if (!ficha) return;
    const novo = aplicarDiferencas(ficha, it.lido, [...marcadas]);
    const r = await salvarPreset(novo);
    setMsg(r.ok ? `Ficha atualizada (${plural(marcadas.size, 'ajuste')}). A versão anterior ficou guardada no histórico.` : r.erro + (r.problemas ? ': ' + r.problemas.filter((x) => x.nivel === 'erro').map((x) => x.msg).join('; ') : ''));
    if (r.ok) setMarcadas(new Set());
  }

  return (
    <details className="ped-item" open={!fechado}>
      <summary>
        <span translate="no">{titulo}</span>
        <MiniCadeia p={{ modulos: Object.fromEntries(Object.entries(it.lido.modulos).map(([k, v]) => [k, { on: v.on, modelo: v.modelo }])) as Preset['modulos'] }} />
        <span className={'ped-estado ' + (!ficha ? '' : difs.length ? 'atencao' : 'bom')}>
          {!ficha ? 'sem ficha no app' : difs.length ? plural(difs.length, 'diferença') : 'igual à ficha'}
        </span>
      </summary>
      <p className="muted">Na pedaleira: Vol {it.lido.vol} · Pan {it.lido.pan} · BPM {it.lido.bpm} · controles: {Object.entries(it.lido.controles).map(([k, v]) => `${k} = ${v}`).join(' · ')}</p>
      {ficha && difs.length > 0 && (
        <>
          <div className="tabela-rolar">
            <table className="tabela-comparar">
              <thead><tr><th scope="col"><span className="sr">Trazer</span></th><th scope="col">Ajuste</th><th scope="col">Na pedaleira</th><th scope="col">Na ficha</th></tr></thead>
              <tbody>
                {difs.map((d) => (
                  <tr key={d.chave} className="dif">
                    <td><input type="checkbox" name={'trazer-' + d.chave} aria-label={`Trazer ${d.onde} da pedaleira`} disabled={d.incerto}
                      checked={marcadas.has(d.chave)} onChange={(e) => setMarcadas((s) => { const n = new Set(s); if (e.target.checked) n.add(d.chave); else n.delete(d.chave); return n; })} /></td>
                    <th scope="row">{d.onde}</th>
                    <td translate="no">{d.pedaleira}{d.incerto && <small className="muted"> (ainda não decifrado)</small>}</td>
                    <td translate="no">{d.ficha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ped-trazer">
            <button type="button" className="link" onClick={() => setMarcadas(new Set(difs.filter((d) => !d.incerto).map((d) => d.chave)))}>Marcar todas</button>
            <button type="button" className="btn" disabled={!marcadas.size} onClick={trazer}><ArrowDownToLine size={18} aria-hidden="true" /> Trazer para a ficha</button>
          </p>
          <p className="dica">“Trazer para a ficha” grava o valor da pedaleira no app (passa pela validação V076 e guarda a versão anterior). O que não marcar fica como está na ficha.</p>
        </>
      )}
      {msg && <p className="prob aviso" role="status">{msg}</p>}
    </details>
  );
}
