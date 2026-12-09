import { useEffect, useState } from 'react';
import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import type { Modulo } from '../../shared/tipos';
import { ORDEM } from '../../shared/tipos';
import { pad3 } from '../../shared/formato';
import { useDados } from '../dados';
import { IconeModulo } from '../componentes/IconeModulo';
import { SeloPS } from '../componentes/Pecas';
import { MODNOME, casa } from '../util';

export function Base() {
  const { mod: modUrl } = useParams();
  const [qs] = useSearchParams();
  const { base, arq } = useDados();
  const mod = (ORDEM.includes(modUrl as Modulo) ? modUrl : 'AMP') as Modulo;
  const alvo = qs.get('m');
  const [q, setQ] = useState('');
  useEffect(() => setQ(''), [mod]);
  useEffect(() => {
    if (!alvo) return;
    const el = document.getElementById('modelo-' + alvo);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('piscar'); }
  }, [alvo, mod]);
  const M = base.modulos[mod];
  const modelos = M.modelos.filter((m) => !q || casa([m.tela, m.nome, m.referencia, m.base, m.tipo, m.params.join(' ')].join(' '), q));
  const usados = (tela: string) => (arq?.presets ?? []).filter((p) => p.modulos[mod]?.modelo === tela);

  return (
    <div className="pagina base">
      <header className="cabeca">
        <div>
          <h1>Base de dados V076</h1>
          <p>Tudo o que existe na sua MK-300 com o firmware V076, conferido nos prints do app. Nomes escritos como aparecem na tela. O selo diz de onde veio cada lista de parâmetros.</p>
        </div>
      </header>
      <nav className="abas-modulo" aria-label="Módulos">
        {ORDEM.map((m) => (
          <NavLink key={m} to={'/base/' + m} className={({ isActive }) => `aba-mod m-${m}${isActive || (m === mod && !modUrl) ? ' on' : ''}`}
            aria-current={m === mod ? 'page' : undefined}>
            <IconeModulo mod={m} /><span>{m}</span><small>{base.modulos[m].contagem}</small>
          </NavLink>
        ))}
      </nav>
      <section className={'base-mod m-' + mod} aria-labelledby="bm-t">
        <header>
          <h2 id="bm-t">{mod} <span>{MODNOME[mod]}</span></h2>
          <p>{M.contagem} modelos{M.nota ? '. ' + M.nota : ''}</p>
          {M.paramsComunsNota && <p className="muted">{M.paramsComunsNota}</p>}
        </header>
        <label className="campo-busca">
          <Search size={18} aria-hidden="true" /><span className="sr">Filtrar modelos</span>
          <input type="search" name="filtro-base" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filtrar ${mod}: nome, marca, referência, parâmetro…`} autoComplete="off" />
        </label>
        <p className="sr" role="status">{modelos.length} modelos</p>
        <ul className="lista-base">
          {modelos.map((m) => {
            const u = usados(m.tela);
            return (
              <li key={m.tela} id={'modelo-' + m.tela} className={m.tela === alvo ? 'alvo' : ''}>
                <div className="lb-nome">
                  <span className="mo-tela" translate="no">{m.tela}</span>
                  <span className="mo-ref">{m.referencia || m.base || ''}{m.tipo && <small className="muted"> ({m.tipo === 'MW' ? 'white-box MW' : m.tipo})</small>}</span>
                </div>
                <div className="lb-params">
                  {m.params.map((x) => <span key={x} className="pchip">{x}</span>)}
                  {m.padrao && <p className="muted pequeno">Padrão: {m.padrao}</p>}
                  {m.nota && <p className="muted pequeno">{m.nota}</p>}
                </div>
                <div className="lb-pe">
                  <SeloPS ps={m.ps} />
                  {u.length > 0 && <span className="usado">nos presets {u.map((p, i) => <span key={p.slot}>{i ? ', ' : ''}<Link to={'/presets/' + pad3(p.slot)}>{pad3(p.slot)}</Link></span>)}</span>}
                </div>
              </li>
            );
          })}
        </ul>
        {!modelos.length && <p className="vazio-filtro">Nenhum modelo com “{q}”.</p>}
      </section>
      <p className="muted">Lista completa com observações e os prints que ainda faltam: <Link to="/guia/18-base-de-dados-mk300">Guia → Base de dados da MK-300</Link>.</p>
    </div>
  );
}
