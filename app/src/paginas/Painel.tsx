import { Link } from 'react-router-dom';
import { Plus, GitCompareArrows, Database, BookOpen, NotebookPen, HardDriveUpload } from 'lucide-react';
import type { Situacao } from '../../shared/tipos';
import { bancoDe, ehFabrica, faixaBanco, pad3, slotsDoBanco } from '../../shared/formato';
import { useDados } from '../dados';
import { BaixarDzh, Carregando, Visor, MiniCadeia } from '../componentes/Pecas';
import { SITUACAO_CURTA, corCategoria, corLed, dataBR, situacaoDe } from '../util';

/** Ajustes que se fazem uma vez na pedaleira (os ids ficam: as marcações já salvas continuam valendo). */
const AJUSTES_UNICOS: [string, string, string][] = [
  ['backup-fabrica', 'Backup completo da pedaleira', 'No M-EFCS: Share all presets. Guarde o arquivo e repita antes de cada importação de vários presets.'],
  ['glob-tail', 'Glob → TAIL: Delay e Reverb em Auto', 'O Tail é global. Em Auto, as repetições não cortam quando você troca de preset.'],
  ['ab-convert', 'Glob → PEDAL-1: A/B Convert ON', 'Sem isso, pisar na ponta do pedal não troca o volume (A) pelo wah (B).'],
  ['calibrar', 'Calibrar o Pedal 1', 'Glob → PEDAL-1 → calibração. Uma vez, e de novo depois de atualizar o firmware.'],
  ['prints-duvida', 'Telas que faltam na base', 'Compress Pro, F Compress e Bass EQ 7 ainda estão “a confirmar”. Tire um print dessas telas no app da pedaleira para completar a base.'],
];

export function Painel() {
  const { arq, estado, mudarEstado, porSlot } = useDados();
  if (!arq) return <div className="pagina"><Carregando /></div>;
  const meus = arq.presets.filter((p) => !ehFabrica(p));
  const sit = (slot: number): Situacao => situacaoDe(estado, { slot, categoria: porSlot.get(slot)?.categoria ?? '' }) ?? 'montar';
  const conta = { montar: 0, montado: 0, aprovado: 0 } as Record<Situacao, number>;
  for (const p of meus) conta[sit(p.slot)]++;
  const proximo = meus.find((p) => sit(p.slot) === 'montar');
  const bancos = [...new Set(meus.map((p) => bancoDe(p.slot)))].sort((a, b) => a - b);
  const notas = Object.entries(estado.notas)
    .flatMap(([slot, l]) => l.map((n) => ({ ...n, slot: +slot })))
    .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0))
    .slice(0, 5);
  const pct = meus.length ? Math.round(((conta.montado + conta.aprovado) / meus.length) * 100) : 0;

  return (
    <div className="pagina painel">
      <section className="painel-heroi" aria-labelledby="ph-t">
        <div className="ph-texto">
          <h1 id="ph-t">Sua pedaleira, banco por banco</h1>
          <p>
            {meus.length} presets seus · {conta.aprovado} aprovados ao vivo · {conta.montado} montados · {conta.montar} a montar.
          </p>
          <div className="medidor" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Presets já montados na pedaleira">
            <span style={{ width: pct + '%' }} />
          </div>
          <p className="ph-pct">{pct}% já está na pedaleira</p>
        </div>
        {proximo && (
          <div className="proximo" style={{ '--c': corLed(proximo.led) } as React.CSSProperties}>
            <Link to={'/presets/' + pad3(proximo.slot)} className="proximo-link">
              <span className="proximo-rot">Próximo a montar</span>
              <Visor p={proximo} grande />
              <span className="proximo-resumo">{proximo.resumo}</span>
              <MiniCadeia p={proximo} />
            </Link>
            <div className="proximo-acoes">
              <BaixarDzh slot={proximo.slot} classe="btn pequeno" />
              {conta.montar > 1 && <Link to="/pedaleira" className="btn pequeno"><HardDriveUpload size={16} aria-hidden="true" /> Levar os {conta.montar} de uma vez</Link>}
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="pb-t">
        <h2 id="pb-t" className="titulo-secao">Seus bancos</h2>
        <ul className="painel-bancos">
          {bancos.map((b) => {
            const info = arq.bancos[String(b)];
            return (
              <li key={b} style={{ '--bc': corCategoria(arq, info?.categoria) } as React.CSSProperties}>
                <Link to={'/presets#banco-' + b}>
                  <span className="pb-num">Banco {b} <small>{faixaBanco(b)}</small></span>
                  <strong>{info?.titulo ?? 'Livre'}</strong>
                  <span className="pb-slots">
                    {slotsDoBanco(b).map((s) => {
                      const p = porSlot.get(s);
                      return (
                        <span key={s} className={'pb-slot' + (p ? ' st-' + sit(s) : ' livre')} translate="no">
                          <i style={{ '--c': p ? corLed(p.led) : undefined } as React.CSSProperties} aria-hidden="true" />
                          {p ? `${pad3(s)} ${p.nome}` : `${pad3(s)} livre`}
                          {p && <span className="sr"> ({SITUACAO_CURTA[sit(s)]})</span>}
                        </span>
                      );
                    })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="painel-duplo">
        <section aria-labelledby="pn-t">
          <h2 id="pn-t" className="titulo-secao">Últimas anotações</h2>
          {notas.length ? (
            <ul className="notas-recentes">
              {notas.map((n) => {
                const p = porSlot.get(n.slot);
                return (
                  <li key={n.id}>
                    <Link to={'/presets/' + pad3(n.slot) + '#diario'}>
                      <span className="nr-topo"><b translate="no">{pad3(n.slot)} {p?.nome}</b> <time dateTime={n.data}>{dataBR(n.data)}</time></span>
                      <span className="nr-txt">{n.texto}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted"><NotebookPen size={16} aria-hidden="true" className="inline" /> Ainda sem anotações. Depois de tocar com um preset, abra-o e escreva no diário o que funcionou e o que mudar.</p>
          )}
        </section>

        <section aria-labelledby="pp-t">
          <h2 id="pp-t" className="titulo-secao">Ajustes únicos da pedaleira</h2>
          <ul className="pendencias">
            {AJUSTES_UNICOS.map(([id, t, d]) => (
              <li key={id}>
                <label>
                  <input type="checkbox" name={'pend-' + id} checked={!!estado.pendencias[id]}
                    onChange={(e) => mudarEstado((s) => ({ ...s, pendencias: { ...s.pendencias, [id]: e.target.checked } }))} />
                  <span><strong>{t}</strong><small>{d}</small></span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <nav className="atalhos" aria-label="Atalhos">
        <Link to="/presets/novo" className="atalho"><Plus aria-hidden="true" /><span><strong>Novo preset</strong><small>Do zero ou copiando um seu</small></span></Link>
        <Link to="/pedaleira" className="atalho"><HardDriveUpload aria-hidden="true" /><span><strong>Pedaleira</strong><small>Levar os presets e ler o que está lá</small></span></Link>
        <Link to="/comparar" className="atalho"><GitCompareArrows aria-hidden="true" /><span><strong>Comparar dois</strong><small>Veja o que muda entre presets</small></span></Link>
        <Link to="/base" className="atalho"><Database aria-hidden="true" /><span><strong>Base V076</strong><small>Todos os modelos, conferidos na tela</small></span></Link>
        <Link to="/guia" className="atalho"><BookOpen aria-hidden="true" /><span><strong>Guia</strong><small>Manual em português, capítulo a capítulo</small></span></Link>
      </nav>
    </div>
  );
}
