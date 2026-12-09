// O guia: os .md da pasta, com navegação por grupos, índice da página, avisos, teclas e fluxos.
import { Children, isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronLeft, ChevronRight, Link2, ExternalLink } from 'lucide-react';
import { DOCS, GRUPOS, docPorId, slug, type Doc } from '../docs';
import { useRolarParaHash } from '../rolar';

declare const __RAIZ__: string;

function texto(n: ReactNode): string {
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(texto).join('');
  if (isValidElement<{ children?: ReactNode }>(n)) return texto(n.props.children);
  return '';
}

// teclas da pedaleira viram "teclinhas"
const TECLA = /(^|[^\w/])(CTRL\/VOL|CtrlA|CtrlB|FS[1-4]|HOME|SAVE|GLOB|DRUM|LOOPER|PARA|MASTER|KNOB ?[1-3]|Dial ?[1-3])(?![\w])/g;
const COR_TECLA: Record<string, string> = { FS1: 'fs1', FS2: 'fs2', CtrlA: 'fs3', CtrlB: 'fs4', FS3: 'fs3', FS4: 'fs4' };
function teclas(filhos: ReactNode): ReactNode {
  return Children.map(filhos, (c) => {
    if (typeof c !== 'string' || !/[A-Z]/.test(c)) return c;
    const partes: ReactNode[] = [];
    let ult = 0;
    for (const m of c.matchAll(TECLA)) {
      const ini = m.index! + m[1].length;
      partes.push(c.slice(ult, ini));
      partes.push(<span key={ini} className={'tecla ' + (COR_TECLA[m[2]] ?? '')} translate="no">{m[2]}</span>);
      ult = ini + m[2].length;
    }
    if (!partes.length) return c;
    partes.push(c.slice(ult));
    return partes;
  });
}

function resolver(doc: Doc, href: string): { para: string; tipo: 'app' | 'ancora' | 'fora' | 'arquivo' } {
  if (/^(https?:|mailto:)/.test(href)) return { para: href, tipo: 'fora' };
  if (href.startsWith('#/')) {
    const r = href.slice(2);
    if (/^(presets|base|globais)/.test(r)) return { para: '/' + r, tipo: 'app' };
    return { para: '/guia/' + r, tipo: 'app' };
  }
  if (href.startsWith('#')) return { para: href, tipo: 'ancora' };
  const [caminho, ancora] = href.split('#');
  const id = decodeURIComponent(caminho.split('/').pop()!.replace(/\.md$/, ''));
  if (caminho.endsWith('.md') && docPorId.has(id)) return { para: '/guia/' + id + (ancora ? '#' + ancora : ''), tipo: 'app' };
  // arquivo local (PDF, imagem, .md fora do guia): servido pelo Vite direto da pasta
  const pasta = doc.caminho.split('/').slice(0, -1).filter((x) => x !== '..' && x !== '');
  const partes = doc.caminho.startsWith('../') || doc.id === 'README' ? [] : pasta;
  for (const x of decodeURIComponent(caminho).split('/')) {
    if (x === '..') partes.pop(); else if (x && x !== '.') partes.push(x);
  }
  return { para: '/@fs' + (__RAIZ__.startsWith('/') ? '' : '/') + __RAIZ__ + '/' + partes.map(encodeURIComponent).join('/'), tipo: 'arquivo' };
}

function Fluxo({ linha }: { linha: string }) {
  const nos = linha.split('→').map((s) => s.trim().replace(/^\[|\]$/g, '')).filter(Boolean);
  return (
    <div className="fluxo" role="img" aria-label={'Fluxo: ' + nos.join(', ')}>
      {nos.map((n, i) => (
        <span key={i} className="fluxo-item">
          {i > 0 && <span className="fio" aria-hidden="true" />}
          <span className={'no' + (/^(IN|INPUT|saídas|Guitarra)/i.test(n) ? ' io' : '')}>{n}</span>
        </span>
      ))}
    </div>
  );
}

export function Guia() {
  const { id } = useParams();
  const doc = docPorId.get(id ?? 'README') ?? docPorId.get('README')!;
  const i = DOCS.indexOf(doc);
  const ant = DOCS[i - 1], prox = DOCS[i + 1];
  const artigo = useRef<HTMLElement>(null);
  const [ativo, setAtivo] = useState('');
  const { pathname } = useLocation();
  useRolarParaHash();

  useEffect(() => { document.title = (doc.id === 'README' ? 'Guia' : doc.nome) + ' · MK-300'; }, [doc]);
  useEffect(() => () => { document.title = 'MK-300 · Estúdio de presets'; }, []);

  // índice que acompanha a leitura
  useEffect(() => {
    const hs = artigo.current?.querySelectorAll('h2[id], h3[id]');
    if (!hs?.length) return;
    const obs = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setAtivo(e.target.id); }, { rootMargin: '-90px 0px -70% 0px' });
    hs.forEach((h) => obs.observe(h));
    return () => obs.disconnect();
  }, [doc]);

  const componentes = useMemo<Components>(() => {
    const titulo = (Tag: 'h2' | 'h3' | 'h4') => function T({ children }: { children?: ReactNode }) {
      const id = slug(texto(children));
      return (
        <Tag id={id}>
          {teclas(children)}
          <a className="ancora" href={'#' + id} aria-label="Link direto para esta seção"><Link2 size={16} aria-hidden="true" /></a>
        </Tag>
      );
    };
    return {
      h1: () => null,
      h2: titulo('h2'),
      h3: titulo('h3'),
      h4: titulo('h4'),
      p: ({ children }) => {
        const t = texto(children).trim();
        return <p className={/^Fontes?:/.test(t) ? 'fontes-p' : undefined}>{teclas(children)}</p>;
      },
      li: ({ children, className }) => <li className={className}>{teclas(children)}</li>,
      td: ({ children, style }) => <td style={style}>{teclas(children)}</td>,
      table: ({ children }) => <div className="tabela-rolar"><table>{children}</table></div>,
      blockquote: ({ children }) => {
        const t = texto(children);
        const tipo = /⚠|Atenção|Cuidado|Importante|Antes de|não confirmad/i.test(t) ? 'atencao' : /\bDica\b|📖/.test(t) ? 'dica' : 'nota';
        return <div className={'callout ' + tipo}>{children}</div>;
      },
      pre: ({ children }) => {
        const c = Children.toArray(children)[0];
        const t = texto(c).trim();
        if (t && !t.includes('\n') && t.includes('→') && !t.includes('|')) return <Fluxo linha={t} />;
        return <pre>{children}</pre>;
      },
      a: ({ href = '', children }) => {
        const r = resolver(doc, href);
        if (r.tipo === 'app') return <Link to={r.para}>{children}</Link>;
        if (r.tipo === 'ancora') return <a href={r.para}>{children}</a>;
        return (
          <a href={r.para} target="_blank" rel="noopener noreferrer">
            {children}{r.tipo === 'fora' && <ExternalLink size={13} aria-hidden="true" className="inline" />}
            <span className="sr"> (abre em nova aba)</span>
          </a>
        );
      },
      img: ({ src = '', alt = '' }) => <img src={resolver(doc, String(src)).para} alt={alt} loading="lazy" />,
    };
  }, [doc]);

  const minutos = Math.max(1, Math.round(doc.md.split(/\s+/).length / 210));

  return (
    <div className="pagina guia" data-grupo={doc.grupo}>
      <aside className="guia-nav" aria-label="Capítulos do guia">
        <details open={typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches}>
          <summary>Capítulos</summary>
          {GRUPOS.map((g) => (
            <div key={g} className="gn-grupo" data-grupo={g}>
              <h2>{g}</h2>
              <ul>
                {DOCS.filter((d) => d.grupo === g).map((d) => (
                  <li key={d.id}>
                    <NavLink to={'/guia/' + d.id} className="gn-link" end>
                      <span className="gn-num" aria-hidden="true">{d.num}</span>{d.nome}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </details>
      </aside>

      <article className="guia-texto" ref={artigo} key={pathname}>
        <header className="guia-cabeca">
          {doc.num && <p className="guia-cap"><span className="ponto" aria-hidden="true" />Capítulo {doc.num} · {doc.grupo}</p>}
          <h1>{doc.nome}</h1>
          <p className="muted">Leitura de {minutos} min</p>
        </header>
        <div className="prosa">
          <Markdown remarkPlugins={[remarkGfm]} components={componentes}>{doc.md}</Markdown>
        </div>
        <nav className="vizinhos" aria-label="Capítulos vizinhos">
          {ant ? <Link className="ant" to={'/guia/' + ant.id}><ChevronLeft aria-hidden="true" /><span><small>Anterior</small><strong>{ant.nome}</strong></span></Link> : <span />}
          {prox ? <Link className="prox" to={'/guia/' + prox.id}><span><small>Próximo</small><strong>{prox.nome}</strong></span><ChevronRight aria-hidden="true" /></Link> : <span />}
        </nav>
      </article>

      {doc.titulos.length > 1 && (
        <nav className="guia-indice" aria-label="Nesta página">
          <p className="gi-titulo">Nesta página</p>
          <ol>
            {doc.titulos.map((h, n) => (
              <li key={n} className={'n' + h.n}>
                <a href={'#' + slug(h.t)} aria-current={ativo === slug(h.t) ? 'location' : undefined}>{h.t}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
