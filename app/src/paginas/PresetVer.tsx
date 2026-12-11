import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Copy, GitCompareArrows, Printer, Wrench, ChevronLeft, ChevronRight, Trash2, ExternalLink, NotebookPen, CircleCheck, Ban, Lock } from 'lucide-react';
import type { Situacao } from '../../shared/tipos';
import { ORDEM } from '../../shared/tipos';
import { bancoDe, ehFabrica, pad3, plural } from '../../shared/formato';
import { pedir, useDados } from '../dados';
import { BaixarDzh, Barra, Cadeia, Carregando, CartaoModulo, Controles, Visor, Vazio, useConfirmar } from '../componentes/Pecas';
import { controlesParaMostrar, type Aviso } from '../../shared/dzh-mapa';
import { SITUACAO, corLed, dataBR, hoje, passosMontagem, panFracao, situacaoDe } from '../util';
import { rolarPara, useRolarParaHash } from '../rolar';

export const AJUDA_BARRAS = {
  vol: 'Volume deste preset. Use para igualar os timbres: bases em 60, solos 2–3 dB acima (65–68).',
  pan: 'Posição no estéreo (esquerda/direita). Deixe em C (centro), principalmente em PA mono ou amp único.',
  bpm: 'Andamento do preset: define o tempo dos delays e modulações com Sync On. Sem Sync, não muda o som.',
};
/** Fração da barra de BPM (a pedaleira aceita de 40 a 300). */
export const bpmFracao = (bpm: number) => (bpm - 40) / 260;

/** Situação do arquivo .dzh deste preset (pronto / itens para conferir / bloqueado), pela prévia da Pedaleira. */
function useStatusDzh(slot: number, ativo: boolean) {
  const [st, setSt] = useState<{ bloqueado: boolean; avisos: Aviso[] } | null>(null);
  useEffect(() => {
    if (!ativo) { setSt(null); return; }
    let vivo = true;
    pedir<{ presets: { slot: number; bloqueado: boolean; avisos: Aviso[] }[] }>('/api/dzh/previa').then((r) => {
      if (vivo && r.ok) setSt(r.presets.find((x) => x.slot === slot) ?? null);
    });
    return () => { vivo = false; };
  }, [slot, ativo]);
  return st;
}

export function PresetVer() {
  const { slot } = useParams();
  const { arq, estado, mudarEstado, apagarPreset } = useDados();
  const [montando, setMontando] = useState(false);
  const [confirmar, dialogo] = useConfirmar();
  const nav = useNavigate();
  useRolarParaHash(!!arq);
  const atual = arq?.presets.find((x) => x.slot === Number(slot));
  const dzh = useStatusDzh(Number(slot), !!atual && !ehFabrica(atual));
  if (!arq) return <div className="pagina"><Carregando /></div>;
  const p = atual;
  if (!p) {
    return (
      <div className="pagina">
        <Vazio titulo={`O slot ${pad3(Number(slot) || 0)} está livre`}>
          <p><Link to={'/presets/novo?slot=' + Number(slot)} className="btn primario">Criar um preset aqui</Link> <Link to="/presets" className="btn">Ver todos</Link></p>
        </Vazio>
      </div>
    );
  }
  // anterior/próximo: entre os seus presets (ou entre os de fábrica, se este for de fábrica)
  const lista = arq.presets.filter((x) => ehFabrica(x) === ehFabrica(p));
  const i = lista.findIndex((x) => x.slot === p.slot);
  const ant = lista[i - 1], prox = lista[i + 1];
  const sit: Situacao = situacaoDe(estado, p) ?? 'montar';
  const info = arq.bancos[String(bancoDe(p.slot))];
  const ligados = ORDEM.filter((m) => p.modulos[m]?.on);
  const desligados = ORDEM.filter((m) => !p.modulos[m]?.on);
  const ctrl = controlesParaMostrar(p, arq.controlesPadrao);
  const passos = passosMontagem(p, arq.controlesPadrao);
  const feitos = estado.passos[p.slot] ?? [];
  const notas = [...(estado.notas[p.slot] ?? [])].sort((a, b) => (a.data < b.data ? 1 : -1));
  const fabrica = ehFabrica(p);
  const confira = dzh?.avisos.filter((a) => a.nivel === 'confira' && !/^(Pedal 2|FS|Pedal 1 B$)/.test(a.onde)) ?? [];

  const marcarSit = (s: Situacao) => mudarEstado((e) => ({ ...e, situacao: { ...e.situacao, [p.slot]: s } }));
  const marcarPasso = (n: number, ok: boolean) => mudarEstado((e) => {
    const l = new Set(e.passos[p.slot] ?? []);
    if (ok) l.add(n); else l.delete(n);
    const novo = { ...e, passos: { ...e.passos, [p.slot]: [...l].sort((a, b) => a - b) } };
    if (l.size === passos.length && (e.situacao[p.slot] ?? 'montar') === 'montar') novo.situacao = { ...e.situacao, [p.slot]: 'montado' };
    return novo;
  });

  async function apagar() {
    const ok = await confirmar({ titulo: `Apagar ${pad3(p!.slot)} ${p!.nome}?`, texto: <p>A ficha sai do app e o slot fica livre. Dá para voltar atrás em Presets › Desfazer a última mudança.</p>, sim: 'Apagar o preset', perigo: true });
    if (!ok) return;
    const r = await apagarPreset(p!.slot);
    if (r.ok) nav('/presets#banco-' + bancoDe(p!.slot)); else await confirmar({ titulo: 'Não consegui apagar', texto: <p>{r.erro}</p>, sim: 'Ok' });
  }

  return (
    <article className="pagina preset" style={{ '--c': corLed(p.led) } as React.CSSProperties}>
      {dialogo}
      <nav className="migalhas" aria-label="Você está em">
        <Link to="/presets">Presets</Link><span aria-hidden="true">/</span>
        <Link to={'/presets#banco-' + bancoDe(p.slot)}>Banco {bancoDe(p.slot)} · {info?.titulo ?? 'Livre'}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{pad3(p.slot)}</span>
      </nav>

      <header className="tela-topo">
        <Visor p={p} grande />
        <h1 className="sr">{pad3(p.slot)} {p.nome}</h1>
        <div className="tela-info">
          <p className="tela-resumo">{p.resumo}</p>
          {p.musica && <p className="meta"><b>Música:</b> {p.musica.titulo}, {p.musica.artista}</p>}
          {p.referencia && <p className="meta"><b>Referência:</b> {p.referencia}</p>}
          {p.afinacao && <p className="meta afinacao"><b>Afinação:</b> {p.afinacao}</p>}
          {fabrica ? (
            <p className="meta fabrica-aviso"><Lock size={16} aria-hidden="true" /> Preset de fábrica, como está na sua pedaleira: só para consulta. Para mudar, use <b>Duplicar</b> num slot livre.</p>
          ) : (
            <>
              <div className="segmento" role="group" aria-label="Situação deste preset">
                {(Object.keys(SITUACAO) as Situacao[]).map((k) => (
                  <button key={k} type="button" className={'st-' + k} aria-pressed={k === sit} onClick={() => marcarSit(k)}>{SITUACAO[k]}</button>
                ))}
              </div>
              {dzh && (
                <p className="status-dzh">
                  {dzh.bloqueado ? <Ban size={16} aria-hidden="true" className="ruim" /> : <CircleCheck size={16} aria-hidden="true" className="bom" />}
                  {dzh.bloqueado ? 'O arquivo .dzh ainda não pode ser gerado.' : 'Arquivo .dzh pronto'}
                  {!dzh.bloqueado && confira.length > 0 && <> · {plural(confira.length, 'item', 'itens')} para conferir na tela</>}
                  {' · '}<Link to={'/pedaleira#ped-' + p.slot}>ver na Pedaleira</Link>
                </p>
              )}
            </>
          )}
        </div>
        <div className="acoes">
          {!fabrica && <Link to={`/presets/${pad3(p.slot)}/editar`} className="btn primario"><Pencil size={18} aria-hidden="true" /> Editar</Link>}
          {!fabrica && (
            <button type="button" className="btn" aria-expanded={montando} aria-controls="montagem" onClick={() => { setMontando(!montando); if (!montando) window.setTimeout(() => rolarPara('montagem'), 30); }}>
              <Wrench size={18} aria-hidden="true" /> {montando ? 'Fechar montagem' : 'Montar na pedaleira'}
            </button>
          )}
          <Link to={'/presets/novo?de=' + p.slot} className="btn"><Copy size={18} aria-hidden="true" /> Duplicar</Link>
          <Link to={'/comparar?a=' + p.slot} className="btn"><GitCompareArrows size={18} aria-hidden="true" /> Comparar</Link>
          <button type="button" className="btn" onClick={() => { setMontando(true); window.setTimeout(() => window.print(), 50); }}><Printer size={18} aria-hidden="true" /> Imprimir</button>
          {!fabrica && <BaixarDzh slot={p.slot} />}
        </div>
      </header>

      {montando && (
        <section className="montagem" id="montagem" aria-labelledby="mt-t">
          <h2 id="mt-t" className="titulo-secao">Modo montagem</h2>
          <p>Siga na ordem com a pedaleira na mão. Cada passo marcado fica salvo; com todos marcados, o preset passa para “montado”.</p>
          <div className="medidor" role="progressbar" aria-label="Passos feitos" aria-valuemin={0} aria-valuemax={passos.length} aria-valuenow={feitos.length}><span style={{ width: Math.round((feitos.length / passos.length) * 100) + '%' }} /></div>
          <ol className="passos">
            {passos.map((t, n) => (
              <li key={n}>
                <input type="checkbox" id={`ps-${n}`} name={`passo-${n}`} checked={feitos.includes(n)} onChange={(e) => marcarPasso(n, e.target.checked)} />
                <label htmlFor={`ps-${n}`}>{t}</label>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="tela" aria-labelledby="tl-t">
        <h2 id="tl-t" className="sr">Tela do preset</h2>
        <div className="barras">
          <Barra rotulo="Preset Vol" valor={p.vol} fracao={p.vol / 100} ajuda={AJUDA_BARRAS.vol} />
          <Barra rotulo="Pan" valor={p.pan} fracao={panFracao(p.pan)} ajuda={AJUDA_BARRAS.pan} centro />
          <Barra rotulo="BPM" valor={p.bpm} fracao={bpmFracao(p.bpm)} ajuda={AJUDA_BARRAS.bpm} />
        </div>
        <Cadeia p={p} onEscolher={(m) => (p.modulos[m]?.on ? rolarPara('mod-' + m) : undefined)} />
      </section>

      <section className="modulos" aria-label="Blocos ligados">
        {ligados.map((m) => <CartaoModulo key={m} mod={m} m={p.modulos[m]} />)}
        <div className="desligados">
          <h3>Desligados</h3>
          <p>
            {desligados.map((m) => (
              <span key={m} className={'desl m-' + m}>{m}{p.modulos[m]?.modelo && <small translate="no"> ({p.modulos[m].modelo} no pedal)</small>}</span>
            ))}
          </p>
        </div>
      </section>

      <div className="preset-textos">
        <section aria-labelledby="ct-t">
          <h2 id="ct-t" className="titulo-secao">Controles</h2>
          <Controles c={ctrl} />
        </section>
        {!!p.porque?.length && (
          <section aria-labelledby="pq-t">
            <h2 id="pq-t" className="titulo-secao">Por que assim</h2>
            <ul className="porque">{p.porque.map((t, n) => <li key={n}>{t}</li>)}</ul>
          </section>
        )}
        {!!p.ajustes?.length && (
          <section aria-labelledby="aj-t" className="largo">
            <h2 id="aj-t" className="titulo-secao">Ajustes rápidos</h2>
            <div className="tabela-rolar">
              <table className="ajustes"><thead><tr><th scope="col">Se…</th><th scope="col">Faça</th></tr></thead>
                <tbody>{p.ajustes.map(([a, b], n) => <tr key={n}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
            </div>
          </section>
        )}
        {!!p.fontes?.length && (
          <section aria-labelledby="ft-t">
            <h2 id="ft-t" className="titulo-secao">Fontes</h2>
            <ul className="fontes">
              {p.fontes.map((f, n) => (
                <li key={n}>
                  {/^https?:/.test(f.u)
                    ? <a href={f.u} target="_blank" rel="noopener noreferrer">{f.t} <ExternalLink size={14} aria-hidden="true" className="inline" /><span className="sr"> (abre em nova aba)</span></a>
                    : <>{f.t} {f.u && <small className="muted">({f.u})</small>}</>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <Diario slot={p.slot} notas={notas} />

      <nav className="vizinhos" aria-label="Presets vizinhos">
        {ant ? <Link className="ant" to={'/presets/' + pad3(ant.slot)}><ChevronLeft aria-hidden="true" /><span><small>Anterior</small><strong translate="no">{pad3(ant.slot)} {ant.nome}</strong></span></Link> : <span />}
        {prox ? <Link className="prox" to={'/presets/' + pad3(prox.slot)}><span><small>Próximo</small><strong translate="no">{pad3(prox.slot)} {prox.nome}</strong></span><ChevronRight aria-hidden="true" /></Link> : <span />}
      </nav>
      {!fabrica && <p className="zona-perigo"><button type="button" className="btn perigo" onClick={apagar}><Trash2 size={18} aria-hidden="true" /> Apagar este preset</button></p>}
    </article>
  );
}

function Diario({ slot, notas }: { slot: number; notas: { id: string; data: string; texto: string }[] }) {
  const { mudarEstado } = useDados();
  const [confirmar, dialogo] = useConfirmar();
  const [texto, setTexto] = useState('');
  const [data, setData] = useState(hoje());
  const adicionar = () => {
    const t = texto.trim();
    if (!t) return;
    const nota = { id: Date.now().toString(36), data, texto: t };
    mudarEstado((e) => ({ ...e, notas: { ...e.notas, [slot]: [...(e.notas[slot] ?? []), nota] } }));
    setTexto('');
  };
  const remover = async (id: string) => {
    if (!(await confirmar({ titulo: 'Apagar esta anotação?', texto: <p>Ela sai do diário deste preset.</p>, sim: 'Apagar', perigo: true }))) return;
    mudarEstado((e) => ({ ...e, notas: { ...e.notas, [slot]: (e.notas[slot] ?? []).filter((n) => n.id !== id) } }));
  };
  return (
    <section className="diario" id="diario" aria-labelledby="di-t">
      {dialogo}
      <h2 id="di-t" className="titulo-secao"><NotebookPen size={20} aria-hidden="true" /> Diário do timbre</h2>
      <p className="muted">Onde tocou, como soou e o que mudar. Fica salvo no app, junto com a situação do preset.</p>
      <form className="diario-form" onSubmit={(e) => { e.preventDefault(); adicionar(); }}>
        <label className="campo">
          <span>Data</span>
          <input type="date" name="data" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <label className="campo largo">
          <span>Anotação</span>
          <textarea name="anotacao" rows={2} value={texto} placeholder="Ex.: culto de domingo, PA da igreja. Ficou embolado no grave: baixar Bass do AMP para 40…"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); adicionar(); } }} />
        </label>
        <button type="submit" className="btn primario" disabled={!texto.trim()}>Anotar</button>
      </form>
      {notas.length > 0 && (
        <ol className="notas">
          {notas.map((n) => (
            <li key={n.id}>
              <time dateTime={n.data}>{dataBR(n.data)}</time>
              <p>{n.texto}</p>
              <button type="button" className="btn-icone pequeno" aria-label={`Apagar anotação de ${dataBR(n.data)}`} onClick={() => remover(n.id)}><Trash2 size={16} aria-hidden="true" /></button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
