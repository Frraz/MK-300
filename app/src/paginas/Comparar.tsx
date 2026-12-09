import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import type { ArquivoPresets, Modulo, Preset, Valor } from '../../shared/tipos';
import { ORDEM, ORDEM_CONTROLES } from '../../shared/tipos';
import { bancoDe, ehFabrica, mostrar, pad3, plural } from '../../shared/formato';
import { controlesParaMostrar } from '../../shared/dzh-mapa';
import { useDados } from '../dados';
import { Carregando, Visor, Vazio } from '../componentes/Pecas';
import { IconeModulo } from '../componentes/IconeModulo';
import { MODNOME, modeloDe, unidadeCurta } from '../util';

/** Grupo de linhas: a tela do preset, um bloco da cadeia ou os controles. */
type Grupo = 'tela' | Modulo | 'controles';
interface Linha { rot: string; a: string; b: string; grupo: Grupo; cabeca?: boolean }

const NOME_GRUPO: Record<'tela' | 'controles', string> = { tela: 'Tela do preset', controles: 'Controles' };

function linhas(base: ReturnType<typeof useDados>['base'], arq: ArquivoPresets, A: Preset, B: Preset): Linha[] {
  const l: Linha[] = [
    { rot: 'Tela do preset', a: '', b: '', grupo: 'tela', cabeca: true },
    { rot: 'LED', a: A.led, b: B.led, grupo: 'tela' },
    { rot: 'Preset Vol', a: String(A.vol), b: String(B.vol), grupo: 'tela' },
    { rot: 'Pan', a: A.pan, b: B.pan, grupo: 'tela' },
    { rot: 'BPM', a: String(A.bpm), b: String(B.bpm), grupo: 'tela' },
    { rot: 'Afinação', a: A.afinacao ?? 'normal (E)', b: B.afinacao ?? 'normal (E)', grupo: 'tela' },
  ];
  const v = (mod: Modulo, k: string, x?: Valor) => (x === undefined ? 'padrão' : mostrar(mod, k, x) + unidadeCurta(mod, k));
  for (const mod of ORDEM) {
    const a = A.modulos[mod], b = B.modulos[mod];
    const ea = a.on ? a.modelo ?? '?' : a.modelo ? `desligado (${a.modelo})` : 'desligado';
    const eb = b.on ? b.modelo ?? '?' : b.modelo ? `desligado (${b.modelo})` : 'desligado';
    l.push({ rot: mod, a: ea, b: eb, grupo: mod, cabeca: true });
    if (!a.on && !b.on) continue;
    const ordem = [...new Set([...(modeloDe(base, mod, a.modelo)?.params ?? []), ...(modeloDe(base, mod, b.modelo)?.params ?? []), ...Object.keys(a.p ?? {}), ...Object.keys(b.p ?? {})])];
    for (const k of ordem) {
      const temA = a.on && (modeloDe(base, mod, a.modelo)?.params.includes(k) ?? false);
      const temB = b.on && (modeloDe(base, mod, b.modelo)?.params.includes(k) ?? false);
      l.push({ rot: k, grupo: mod, a: temA ? v(mod, k, a.p?.[k]) : '–', b: temB ? v(mod, k, b.p?.[k]) : '–' });
    }
  }
  const ca = controlesParaMostrar(A, arq.controlesPadrao), cb = controlesParaMostrar(B, arq.controlesPadrao);
  l.push({ rot: 'Controles', a: '', b: '', grupo: 'controles', cabeca: true });
  for (const k of ORDEM_CONTROLES) if (ca[k] || cb[k]) l.push({ rot: k, a: ca[k] ?? '–', b: cb[k] ?? '–', grupo: 'controles' });
  return l;
}

export function Comparar() {
  const { arq, base } = useDados();
  const [qs, setQs] = useSearchParams();
  const [soDif, setSoDif] = useState(true);
  if (!arq) return <div className="pagina"><Carregando /></div>;
  const lista = arq.presets;
  const sa = Number(qs.get('a')) || lista.find((p) => !ehFabrica(p))?.slot || 1;
  const A = lista.find((p) => p.slot === sa);
  const sb = Number(qs.get('b')) || lista[lista.findIndex((p) => p.slot === sa) + 1]?.slot || lista[0]?.slot;
  const B = lista.find((p) => p.slot === sb);
  const muda = (k: 'a' | 'b', v: string) => { const n = new URLSearchParams(qs); n.set('a', String(k === 'a' ? v : sa)); n.set('b', String(k === 'b' ? v : sb)); setQs(n, { replace: true }); };

  if (!A || !B) return <div className="pagina"><Vazio titulo="Escolha dois presets"><p><Link to="/presets">Ver presets</Link></p></Vazio></div>;
  const todas = linhas(base, arq, A, B);
  const difere = (x: Linha) => !x.cabeca && x.a !== x.b || (x.cabeca && x.grupo !== 'tela' && x.grupo !== 'controles' && x.a !== x.b);
  const difs = todas.filter(difere).length;
  const grupoMuda = (g: Grupo) => todas.some((y) => y.grupo === g && difere(y));
  const gruposQueMudam = [...new Set(todas.filter(difere).map((x) => x.grupo))];
  const visiveis = todas.filter((x) => !soDif || difere(x) || (x.cabeca && grupoMuda(x.grupo)));

  // presets agrupados por banco; a fábrica por último
  const bancos = [...new Set(lista.map((p) => bancoDe(p.slot)))].sort((a, b) => {
    const fa = lista.some((p) => bancoDe(p.slot) === a && ehFabrica(p)), fb = lista.some((p) => bancoDe(p.slot) === b && ehFabrica(p));
    return Number(fa) - Number(fb) || a - b;
  });
  const seletor = (k: 'a' | 'b', v: number) => (
    <label className="campo">
      <span>Preset {k.toUpperCase()}</span>
      <select name={'preset-' + k} value={v} onChange={(e) => muda(k, e.target.value)}>
        {bancos.map((b) => (
          <optgroup key={b} label={`Banco ${b} · ${arq.bancos[String(b)]?.titulo ?? 'Livre'}`}>
            {lista.filter((p) => bancoDe(p.slot) === b).map((p) => <option key={p.slot} value={p.slot}>{pad3(p.slot)} {p.nome}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
  const nomeGrupo = (g: Grupo) => (g === 'tela' || g === 'controles' ? NOME_GRUPO[g] : g);

  return (
    <div className="pagina comparar">
      <header className="cabeca">
        <div>
          <h1>Comparar presets</h1>
          <p>O que muda de um para o outro, na ordem da cadeia. Bom para entender por que um soa diferente do outro e para criar variações.</p>
        </div>
      </header>
      <div className="comparar-topo">
        <div>{seletor('a', sa)}<Link to={'/presets/' + pad3(A.slot)}><Visor p={A} /></Link></div>
        <button type="button" className="btn-icone" aria-label="Trocar A e B" onClick={() => { const n = new URLSearchParams(); n.set('a', String(sb)); n.set('b', String(sa)); setQs(n, { replace: true }); }}>
          <ArrowLeftRight aria-hidden="true" />
        </button>
        <div>{seletor('b', sb)}<Link to={'/presets/' + pad3(B.slot)}><Visor p={B} /></Link></div>
      </div>

      <div className="comparar-opcoes">
        <p role="status">{difs ? plural(difs, 'diferença') : 'Os dois são iguais.'}</p>
        {gruposQueMudam.length > 0 && (
          <nav className="cmp-resumo" aria-label="Onde muda">
            {gruposQueMudam.map((g) => (
              <a key={g} href={'#cmp-' + g} className={'cmp-chip' + (g !== 'tela' && g !== 'controles' ? ' m-' + g : '')}
                onClick={(e) => { e.preventDefault(); document.getElementById('cmp-' + g)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>
                {g !== 'tela' && g !== 'controles' && <IconeModulo mod={g} />} {nomeGrupo(g)}
              </a>
            ))}
          </nav>
        )}
        <label className="troca"><input type="checkbox" name="so-diferencas" checked={soDif} onChange={(e) => setSoDif(e.target.checked)} /> Mostrar só o que muda</label>
      </div>

      <div className="tabela-rolar">
        <table className="tabela-comparar empilhar">
          <thead><tr><th scope="col">Ajuste</th><th scope="col" translate="no">{pad3(A.slot)} {A.nome}</th><th scope="col" translate="no">{pad3(B.slot)} {B.nome}</th></tr></thead>
          <tbody>
            {visiveis.map((x, n) => {
              const mod = x.grupo !== 'tela' && x.grupo !== 'controles' ? x.grupo : undefined;
              return (
                <tr key={n} id={x.cabeca ? 'cmp-' + x.grupo : undefined} className={(x.cabeca ? 'linha-mod ' + (mod ? 'm-' + mod : 'linha-grupo') : '') + (difere(x) ? ' dif' : '')}>
                  <th scope="row" colSpan={x.cabeca && !mod ? 3 : undefined}>
                    {x.cabeca ? <span className="cmp-mod">{mod && <IconeModulo mod={mod} />} {nomeGrupo(x.grupo)} {mod && <small>{MODNOME[mod]}</small>}</span> : x.rot}
                  </th>
                  {!(x.cabeca && !mod) && (
                    <>
                      <td translate="no" data-rotulo={`${pad3(A.slot)} ${A.nome}`}>{x.a}</td>
                      <td translate="no" data-rotulo={`${pad3(B.slot)} ${B.nome}`}>{x.b}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
