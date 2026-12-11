import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import type { Preset, Situacao } from '../../shared/tipos';
import { bancoDe, faixaBanco, letraDe, pad3, slotsDoBanco } from '../../shared/formato';
import { useDados } from '../dados';
import { Carregando, DesfazerUltima, MiniCadeia } from '../componentes/Pecas';
import { SITUACAO, SITUACAO_CURTA, casa, corCategoria, corLed, situacaoDe, textoBusca } from '../util';
import { useRolarParaHash } from '../rolar';

export function Presets() {
  const { arq, estado, porSlot } = useDados();
  const [cat, setCat] = useState('');
  const [sit, setSit] = useState<Situacao | ''>('');
  const [q, setQ] = useState('');
  useRolarParaHash(!!arq);

  // situação de um slot: null = fábrica (não tem situação)
  const st = (slot: number): Situacao | null => { const p = porSlot.get(slot); return p ? situacaoDe(estado, p) : null; };
  const filtrados = useMemo(() => (arq?.presets ?? []).filter((p) =>
    (!cat || p.categoria === cat) && (!sit || st(p.slot) === sit) && (!q || casa(textoBusca(p), q))),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [arq, cat, sit, q, estado.situacao]);

  if (!arq) return <div className="pagina"><Carregando /></div>;
  const filtrando = !!(cat || sit || q);
  const porBanco = new Map<number, Preset[]>();
  for (const p of filtrados) {
    const b = bancoDe(p.slot);
    porBanco.set(b, [...(porBanco.get(b) ?? []), p]);
  }
  // bancos com título (mesmo vazios) aparecem, para você ver onde cabe preset novo
  const bancos = filtrando ? [...porBanco.keys()] : [...new Set([...Object.keys(arq.bancos).map(Number), ...porBanco.keys()])];
  bancos.sort((a, b) => a - b);
  // a fábrica vai por último: é só consulta
  const cats = Object.keys(arq.categorias).filter((c) => arq.presets.some((p) => p.categoria === c)).sort((a, b) => Number(a === 'fabrica') - Number(b === 'fabrica'));

  return (
    <div className="pagina presets">
      <header className="cabeca">
        <div>
          <h1>Presets</h1>
          <p>Os 40 bancos da pedaleira, com 4 presets cada (A, B, C, D). Cada ponto é um preset, na cor do LED dele.</p>
        </div>
        <div className="cabeca-acoes">
          <DesfazerUltima />
          <Link to="/presets/novo" className="btn primario"><Plus size={18} aria-hidden="true" /> Novo preset</Link>
        </div>
      </header>

      <nav className="mapa-bancos" aria-label="Os 40 bancos">
        {Array.from({ length: 40 }, (_, i) => i + 1).map((b) => {
          const info = arq.bancos[String(b)];
          const slots = slotsDoBanco(b);
          const tem = slots.some((s) => porSlot.has(s));
          const conteudo = (
            <>
              <span className="mb-n">{b}</span>
              <span className="mb-pontos">
                {slots.map((s) => {
                  const p = porSlot.get(s);
                  return <i key={s} className={p ? 'st-' + (st(s) ?? 'fabrica') : 'nenhum'} style={{ '--c': p ? corLed(p.led) : undefined } as React.CSSProperties} />;
                })}
              </span>
              <span className="sr">{info?.titulo ?? 'livre'}{tem ? `: ${slots.filter((s) => porSlot.has(s)).map((s) => `${pad3(s)} ${st(s) ? SITUACAO_CURTA[st(s)!] : 'fábrica'}`).join(', ')}` : ''}</span>
            </>
          );
          const estilo = { '--bc': corCategoria(arq, info?.categoria ?? 'livre') } as React.CSSProperties;
          return tem || info
            ? <a key={b} href={'#banco-' + b} className={'mb' + (tem ? ' tem' : '')} style={estilo} title={`Banco ${b} · ${faixaBanco(b)} · ${info?.titulo ?? 'livre'}`}
                onClick={(e) => { e.preventDefault(); history.replaceState(null, '', '#banco-' + b); document.getElementById('banco-' + b)?.scrollIntoView({ block: 'start' }); }}>{conteudo}</a>
            : <span key={b} className="mb" style={estilo} title={`Banco ${b} · livre`}>{conteudo}</span>;
        })}
      </nav>
      <div className="legendas">
        <ul className="legenda" aria-label="Legenda das cores dos bancos">
          {cats.map((c) => <li key={c} style={{ '--bc': corCategoria(arq, c) } as React.CSSProperties}><i />{arq.categorias[c].nome}</li>)}
        </ul>
        <ul className="legenda legenda-pontos" aria-label="Legenda dos pontos">
          <li><i className="st-montar" />a montar</li>
          <li><i className="st-montado" />montado</li>
          <li><i className="st-aprovado" />aprovado ao vivo</li>
          <li><i className="st-fabrica" />fábrica</li>
        </ul>
      </div>

      <div className="filtros" role="search">
        <label className="campo-busca">
          <Search size={18} aria-hidden="true" />
          <span className="sr">Filtrar presets</span>
          <input type="search" name="filtro" placeholder="Filtrar: nome, música, amp (ex.: Mesa)…" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        </label>
        <div className="chips" role="group" aria-label="Categoria">
          <button type="button" className="chip" aria-pressed={!cat} onClick={() => setCat('')}>Todas</button>
          {cats.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} style={{ '--bc': corCategoria(arq, c) } as React.CSSProperties} onClick={() => setCat(cat === c ? '' : c)}>
              {arq.categorias[c].nome}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Situação">
          {(['montar', 'montado', 'aprovado'] as Situacao[]).map((s) => (
            <button key={s} type="button" className={'chip st-' + s} aria-pressed={sit === s} onClick={() => setSit(sit === s ? '' : s)} title="Só os seus presets (a fábrica fica de fora)">{SITUACAO_CURTA[s]}</button>
          ))}
        </div>
      </div>
      <p className="sr" role="status">{filtrados.length} presets</p>
      {filtrando && <p className="muted filtro-total">{filtrados.length === 1 ? '1 preset' : `${filtrados.length} presets`} com esse filtro. <button type="button" className="link" onClick={() => { setCat(''); setSit(''); setQ(''); }}>Limpar filtros</button></p>}

      {bancos.map((b) => {
        const info = arq.bancos[String(b)];
        const lista = porBanco.get(b) ?? [];
        return (
          <section key={b} id={'banco-' + b} className="banco" style={{ '--bc': corCategoria(arq, info?.categoria) } as React.CSSProperties} aria-labelledby={'bt-' + b}>
            <header className="banco-topo">
              <h2 id={'bt-' + b}><span className="banco-num">Banco {b}</span> {info?.titulo ?? 'Livre'}</h2>
              <span className="banco-faixa">{faixaBanco(b)}</span>
              {info && arq.categorias[info.categoria] && <p className="banco-desc">{arq.categorias[info.categoria].desc}</p>}
            </header>
            <ul className="grade-presets">
              {slotsDoBanco(b).map((s) => {
                const p = lista.find((x) => x.slot === s);
                if (!p) {
                  if (filtrando || porSlot.has(s)) return null;
                  if (info?.categoria === 'fabrica') {
                    return (
                      <li key={s} className="pc pc-fabrica">
                        <span className="pc-slot"><b>{pad3(s)}</b> {letraDe(s)}</span>
                        <span>Preset de fábrica, fica na pedaleira</span>
                      </li>
                    );
                  }
                  return (
                    <li key={s} className="pc pc-livre">
                      <Link to={'/presets/novo?slot=' + s}>
                        <span className="pc-slot"><b>{pad3(s)}</b> {letraDe(s)}</span>
                        <span className="pc-livre-txt"><Plus size={18} aria-hidden="true" /> Criar preset aqui</span>
                      </Link>
                    </li>
                  );
                }
                return <CartaoPreset key={s} p={p} sit={st(s)} />;
              })}
            </ul>
          </section>
        );
      })}
      {!filtrados.length && <p className="vazio-filtro">Nenhum preset com esse filtro. <button type="button" className="link" onClick={() => { setCat(''); setSit(''); setQ(''); }}>Limpar filtros</button></p>}
    </div>
  );
}

function CartaoPreset({ p, sit }: { p: Preset; sit: Situacao | null }) {
  const amp = p.modulos.AMP?.on ? p.modulos.AMP.modelo : '';
  return (
    <li className="pc">
      <Link to={'/presets/' + pad3(p.slot)} style={{ '--c': corLed(p.led) } as React.CSSProperties}>
        <span className="pc-topo">
          <span className="pc-slot"><b>{pad3(p.slot)}</b> {letraDe(p.slot)}</span>
          {sit ? <span className={'pilula st-' + sit}>{SITUACAO[sit]}</span> : <span className="pilula st-fabrica">Fábrica</span>}
        </span>
        <span className="lcd" translate="no"><span className="led" aria-hidden="true" />{p.nome}</span>
        <span className="pc-resumo">{p.resumo}</span>
        <span className="pc-pe"><MiniCadeia p={p} />{amp && <span className="pc-amp" translate="no">{amp}</span>}</span>
      </Link>
    </li>
  );
}
