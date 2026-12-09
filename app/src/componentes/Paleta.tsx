// Busca global (Ctrl+K ou /): presets, modelos da base V076 e o guia.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Database, BookOpen, CornerDownLeft } from 'lucide-react';
import { ORDEM } from '../../shared/tipos';
import { ehFabrica, pad3 } from '../../shared/formato';
import { useDados } from '../dados';
import { DOCS, slug } from '../docs';
import { casa, textoBusca } from '../util';

interface Item { tipo: 'preset' | 'modelo' | 'guia'; titulo: string; sub: string; texto: string; para: string }

export function Paleta({ onFechar }: { onFechar: () => void }) {
  const { arq, base } = useDados();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const nav = useNavigate();
  const dlg = useRef<HTMLDialogElement>(null);
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const d = dlg.current!;
    d.showModal();
    return () => d.close();
  }, []);

  const itens = useMemo<Item[]>(() => {
    const l: Item[] = [];
    for (const p of arq?.presets ?? []) {
      l.push({ tipo: 'preset', titulo: `${pad3(p.slot)} ${p.nome}${ehFabrica(p) ? ' (fábrica)' : ''}`, sub: p.resumo, para: '/presets/' + pad3(p.slot), texto: textoBusca(p) });
    }
    for (const mod of ORDEM) for (const m of base.modulos[mod].modelos) {
      l.push({ tipo: 'modelo', titulo: `${mod} · ${m.tela}`, sub: m.referencia || m.base || m.params.join(', '), para: `/base/${mod}?m=${encodeURIComponent(m.tela)}`,
        texto: [mod, m.tela, m.referencia, m.base, m.tipo].join(' ') });
    }
    for (const d of DOCS) {
      l.push({ tipo: 'guia', titulo: d.titulo, sub: d.grupo, para: '/guia/' + d.id, texto: d.titulo });
      for (const { t } of d.titulos) l.push({ tipo: 'guia', titulo: t, sub: d.titulo, para: `/guia/${d.id}#${slug(t)}`, texto: t + ' ' + d.nome });
    }
    return l;
  }, [arq, base]);

  const achados = useMemo(() => {
    if (!q.trim()) return itens.filter((i) => i.tipo === 'preset').slice(0, 12);
    const r = itens.filter((i) => casa(i.texto, q));
    // presets primeiro, depois modelos, depois guia; no máximo 40
    return [...r.filter((i) => i.tipo === 'preset'), ...r.filter((i) => i.tipo === 'modelo').slice(0, 15), ...r.filter((i) => i.tipo === 'guia').slice(0, 15)].slice(0, 40);
  }, [itens, q]);

  useEffect(() => setSel(0), [q]);
  useEffect(() => { lista.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const ir = (i?: Item) => { if (!i) return; onFechar(); nav(i.para); };
  const Icone = { preset: SlidersHorizontal, modelo: Database, guia: BookOpen };
  const nomeTipo = { preset: 'Preset', modelo: 'Modelo', guia: 'Guia' };

  return (
    <dialog ref={dlg} className="paleta" aria-label="Buscar" onCancel={(e) => { e.preventDefault(); onFechar(); }}
      onClick={(e) => { if (e.target === dlg.current) onFechar(); }}>
      <div className="paleta-campo">
        <Search size={20} aria-hidden="true" />
        <input autoFocus name="busca" type="search" placeholder="Preset, modelo (ex.: 5150, TS9) ou assunto do guia…" value={q} autoComplete="off" spellCheck={false}
          role="combobox" aria-expanded="true" aria-controls="paleta-lista" aria-activedescendant={achados[sel] ? 'pi-' + sel : undefined}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(achados.length - 1, s + 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            else if (e.key === 'Enter') { e.preventDefault(); ir(achados[sel]); }
          }} />
        <kbd>Esc</kbd>
      </div>
      <ul className="paleta-lista" id="paleta-lista" role="listbox" ref={lista} aria-label="Resultados">
        {achados.map((i, n) => {
          const I = Icone[i.tipo];
          return (
            <li key={i.para + n} id={'pi-' + n} role="option" aria-selected={n === sel}
              onMouseMove={() => setSel(n)} onClick={() => ir(i)}>
              <I size={18} aria-hidden="true" className={'pi-icone t-' + i.tipo} />
              <span className="pi-txt"><strong translate={i.tipo === 'guia' ? undefined : 'no'}>{i.titulo}</strong><small>{i.sub}</small></span>
              <span className="pi-tipo">{nomeTipo[i.tipo]}</span>
              {n === sel && <CornerDownLeft size={16} aria-hidden="true" />}
            </li>
          );
        })}
        {!achados.length && <li className="paleta-nada" role="presentation">Nada encontrado para “{q}”. Tente o nome na tela (ex.: 16MES_RED) ou a marca (Mesa).</li>}
      </ul>
    </dialog>
  );
}
