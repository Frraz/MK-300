// Peças visuais da tela do preset, no estilo do app MK300.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Download, RefreshCw, TriangleAlert, Undo2 } from 'lucide-react';
import type { BlocoPreset, Modulo, Preset, StatusParam } from '../../shared/tipos';
import { ORDEM, ORDEM_CONTROLES } from '../../shared/tipos';
import { bancoDe, letraDe, pad3 } from '../../shared/formato';
import { pedir, useDados } from '../dados';
import { IconeModulo } from './IconeModulo';
import { Knob } from './Knob';
import { MODNOME, PS, corLed, modeloDe } from '../util';

export function Visor({ p, grande }: { p: Pick<Preset, 'slot' | 'nome' | 'led'>; grande?: boolean }) {
  return (
    <div className={'visor' + (grande ? ' grande' : '')} style={{ '--c': corLed(p.led) } as React.CSSProperties} translate="no">
      <span className="led" aria-hidden="true" />
      <span className="visor-slot">[{pad3(p.slot)}]</span>
      <span className="visor-nome">{p.nome || 'SEM NOME'}</span>
      {grande && <span className="visor-pos">Banco {bancoDe(p.slot)} · {letraDe(p.slot)}</span>}
    </div>
  );
}

/** Barra no estilo da tela da pedaleira. Com centro (Pan), a cor sai do meio para o lado escolhido. */
export function Barra({ rotulo, valor, fracao, ajuda, children, centro }: { rotulo: string; valor: ReactNode; fracao: number; ajuda?: string; children?: ReactNode; centro?: boolean }) {
  const f = Math.max(0, Math.min(1, fracao));
  const cheia = centro
    ? { left: Math.round(Math.min(f, 0.5) * 100) + '%', width: Math.max(1.5, Math.round(Math.abs(f - 0.5) * 100)) + '%' }
    : { width: Math.round(f * 100) + '%' };
  return (
    <div className={'barra' + (centro ? ' centro' : '')}>
      <div className="barra-trilho">
        <span className="barra-cheia" style={cheia} />
        {centro && <span className="barra-meio" aria-hidden="true" />}
        <span className="barra-rotulo">{rotulo}</span>
        <span className="barra-valor">{valor}</span>
      </div>
      {children}
      {ajuda && <p className="barra-ajuda">{ajuda}</p>}
    </div>
  );
}

/** Os 11 blocos, na ordem do app. onEscolher recebe o módulo clicado. */
export function Cadeia({ p, onEscolher, ativo }: { p: Pick<Preset, 'modulos'>; onEscolher?: (m: Modulo) => void; ativo?: Modulo }) {
  return (
    <ol className="cadeia" aria-label="Cadeia de efeitos, na ordem do app">
      {ORDEM.map((mod) => {
        const m = p.modulos[mod] ?? { on: false };
        const conteudo = (
          <>
            <IconeModulo mod={mod} />
            <span className="cad-nome">{mod}</span>
            <span className="sr">{m.on ? ' ligado' : ' desligado'}{m.modelo ? ', ' + m.modelo : ''}</span>
          </>
        );
        const cls = `bloco m-${mod}${m.on ? ' on' : ''}${ativo === mod ? ' ativo' : ''}`;
        return (
          <li key={mod}>
            {onEscolher ? (
              <button type="button" className={cls} title={`${mod}${m.modelo ? ': ' + m.modelo : ''}`} onClick={() => onEscolher(mod)}>{conteudo}</button>
            ) : (
              <span className={cls} title={`${mod}${m.modelo ? ': ' + m.modelo : ''}`}>{conteudo}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function MiniCadeia({ p }: { p: Pick<Preset, 'modulos'> }) {
  return (
    <span className="mini-cadeia" aria-hidden="true">
      {ORDEM.map((mod) => <i key={mod} className={`m-${mod}${p.modulos[mod]?.on ? ' on' : ''}`} />)}
    </span>
  );
}

export function SeloPS({ ps }: { ps: StatusParam }) {
  const b = PS[ps] ?? PS.oficial;
  return <span className={'selo selo-' + b.cls}>{b.txt}</span>;
}

/** Cartão de um módulo ligado, só leitura, com os knobs na ordem da tela. */
export function CartaoModulo({ mod, m, marcar }: { mod: Modulo; m: BlocoPreset; marcar?: Set<string> }) {
  const { base } = useDados();
  const info = modeloDe(base, mod, m.modelo);
  const params = [...(info?.params ?? [])];
  for (const k of Object.keys(m.p ?? {})) if (!params.includes(k)) params.push(k);
  const ref = info?.referencia || info?.base || '';
  return (
    <section className={`cartao-mod m-${mod}`} id={'mod-' + mod} aria-labelledby={'mt-' + mod}>
      <header className="cm-topo">
        <span className="cm-icone"><IconeModulo mod={mod} /></span>
        <h3 id={'mt-' + mod}><span className="cm-sigla">{mod}</span> <span className="cm-desc">{MODNOME[mod]}</span></h3>
        <span className="cm-modelo" translate="no">{m.modelo}</span>
      </header>
      <div className="knobs">
        {params.map((k) => <Knob key={k} mod={mod} param={k} valor={m.p?.[k]} marcado={marcar?.has(k)} />)}
      </div>
      <footer className="cm-pe">
        {info && <SeloPS ps={info.ps} />}
        {ref && <span className="cm-ref">Modelo de: {ref}</span>}
        {mod === 'AMP' && info?.tipo === 'captura' && <span className="cm-ref">Captura: sem Tone; neutro = 50 · Reso 0 · Bright 100</span>}
      </footer>
    </section>
  );
}

export function Controles({ c }: { c: Record<string, string> }) {
  return (
    <dl className="controles">
      {ORDEM_CONTROLES.filter((k) => c[k]).map((k) => (
        <div key={k} className="controle">
          <dt><span className="tecla" translate="no">{k}</span></dt>
          <dd>{c[k]}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Vazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="vazio">
      <h2>{titulo}</h2>
      {children}
    </div>
  );
}

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return <p className="carregando" role="status">{texto}</p>;
}

/** Mensagem de erro com um botão "Tentar de novo". */
export function ErroTentar({ msg, onTentar }: { msg: string; onTentar?: () => void }) {
  return (
    <div className="prob erro erro-tentar" role="alert">
      <TriangleAlert size={18} aria-hidden="true" />
      <p>{msg}</p>
      {onTentar && <button type="button" className="btn" onClick={onTentar}><RefreshCw size={16} aria-hidden="true" /> Tentar de novo</button>}
    </div>
  );
}

export interface PedidoConfirmar { titulo: string; texto: ReactNode; sim: string; nao?: string; perigo?: boolean }

/** Diálogo de confirmação do app (no lugar do window.confirm). */
export function Confirmar({ titulo, texto, sim, nao = 'Cancelar', perigo, onResposta }: PedidoConfirmar & { onResposta: (ok: boolean) => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={dlg} className="confirmar" aria-labelledby="cf-t" onCancel={(e) => { e.preventDefault(); onResposta(false); }}>
      <h2 id="cf-t">{titulo}</h2>
      <div className="confirmar-texto">{texto}</div>
      <div className="confirmar-botoes">
        <button type="button" className="btn" autoFocus={perigo} onClick={() => onResposta(false)}>{nao}</button>
        <button type="button" className={'btn ' + (perigo ? 'perigo' : 'primario')} autoFocus={!perigo} onClick={() => onResposta(true)}>{sim}</button>
      </div>
    </dialog>
  );
}

/** const [confirmar, dialogo] = useConfirmar(); if (await confirmar({...})) …; e ponha {dialogo} no JSX. */
export function useConfirmar() {
  const [pedido, setPedido] = useState<(PedidoConfirmar & { res: (ok: boolean) => void }) | null>(null);
  const confirmar = (p: PedidoConfirmar) => new Promise<boolean>((res) => setPedido({ ...p, res }));
  const dialogo = pedido ? <Confirmar {...pedido} onResposta={(ok) => { pedido.res(ok); setPedido(null); }} /> : null;
  return [confirmar, dialogo] as const;
}

/** Baixa o .dzh de um preset (para o Import current preset do M-EFCS). Se não der, explica e aponta a Pedaleira. */
export function BaixarDzh({ slot, classe = 'btn' }: { slot: number; classe?: string }) {
  const [erro, setErro] = useState<string | null>(null);
  const [baixando, setBaixando] = useState(false);
  async function baixar() {
    setErro(null); setBaixando(true);
    try {
      const r = await fetch('/api/dzh/preset/' + slot);
      if (!r.ok) {
        const j = await r.json().catch(() => ({ erro: 'Não consegui gerar o arquivo.' }));
        const falta = (j.avisos ?? []).filter((a: { nivel: string }) => a.nivel === 'falta').map((a: { onde: string }) => a.onde);
        setErro(j.erro + (falta.length ? ' Falta: ' + falta.join(', ') + '.' : ''));
        return;
      }
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = (r.headers.get('Content-Disposition')?.match(/filename="(.+?)"/) ?? [])[1] ?? 'preset.dzh';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setErro('Não consegui falar com o app. Ele está rodando?');
    } finally {
      setBaixando(false);
    }
  }
  return (
    <>
      <button type="button" className={classe} onClick={baixar} disabled={baixando} title="Arquivo deste preset, para o Import current preset do M-EFCS">
        <Download size={18} aria-hidden="true" /> {baixando ? 'Gerando…' : 'Baixar .dzh'}
      </button>
      {erro && <p className="prob erro baixar-erro" role="alert">{erro} <Link to="/pedaleira">Ver na Pedaleira</Link></p>}
    </>
  );
}

interface MudancaResumo { quando: string; acao: 'gravar' | 'apagar' | 'volumes'; presets: { slot: number; nome: string }[] }
const ACAO: Record<MudancaResumo['acao'], string> = { gravar: 'salvou', apagar: 'apagou', volumes: 'mudou o volume de' };

/** "Desfazer a última mudança": lê o diário do app e volta a mudança mais nova (um passo por clique). */
export function DesfazerUltima() {
  const { arq, desfazer } = useDados();
  const [ultima, setUltima] = useState<MudancaResumo | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmar, dialogo] = useConfirmar();
  useEffect(() => {
    let vivo = true;
    pedir<{ mudancas: MudancaResumo[] }>('/api/historico').then((r) => { if (vivo) setUltima(r.ok ? r.mudancas?.[0] ?? null : null); });
    return () => { vivo = false; };
  }, [arq]);
  if (!ultima) return msg ? <p className="desfazer-msg" role="status">{msg}</p> : null;
  const quais = ultima.presets.map((p) => `${pad3(p.slot)} ${p.nome}`);
  const lista = quais.length > 3 ? `${quais.slice(0, 3).join(', ')} e mais ${quais.length - 3}` : quais.join(', ');
  const quando = new Date(ultima.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  async function clicar() {
    const ok = await confirmar({
      titulo: 'Desfazer a última mudança?',
      texto: <p>Em {quando} você {ACAO[ultima!.acao]} <b translate="no">{lista}</b>. Esse preset volta a ser como era antes.</p>,
      sim: 'Desfazer',
    });
    if (!ok) return;
    const r = await desfazer();
    setMsg(r.ok ? `Desfeito: ${lista}.` : r.erro ?? 'Não consegui desfazer.');
  }
  return (
    <div className="desfazer">
      <button type="button" className="btn" onClick={clicar} title={`Última mudança: ${ACAO[ultima.acao]} ${lista} (${quando})`}>
        <Undo2 size={18} aria-hidden="true" /> Desfazer a última mudança
      </button>
      {msg && <p className="desfazer-msg" role="status">{msg}</p>}
      {dialogo}
    </div>
  );
}
