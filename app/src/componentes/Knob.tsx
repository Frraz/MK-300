// Knob no estilo do app MK300: anel com o valor no centro.
// Só leitura (role="img") ou editável (role="slider"): arrastar na vertical, roda do mouse,
// setas (Shift = 10 passos), Home/End, Enter ou duplo clique para digitar, Delete = voltar ao padrão.
import { useEffect, useId, useRef, useState } from 'react';
import type { Modulo, Valor } from '../../shared/tipos';
import { ajustar, controleDe, fracao, limitar, mostrar, valorInicial } from '../../shared/formato';

const R = 38, A0 = 135, SW = 270;
const pt = (a: number, r = R) => { const t = (a * Math.PI) / 180; return [50 + r * Math.cos(t), 50 + r * Math.sin(t)]; };
function arco(a0: number, a1: number) {
  if (a1 < a0) [a0, a1] = [a1, a0];
  if (a1 - a0 < 0.5) a1 = a0 + 0.5;
  const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

interface Props {
  mod: Modulo;
  param: string;
  valor?: Valor;
  onChange?: (v: Valor | undefined) => void;
  marcado?: boolean;
  erro?: boolean;
}

export function Knob({ mod, param, valor, onChange, marcado, erro }: Props) {
  const c = controleDe(mod, param);
  const tem = valor !== undefined && valor !== null;
  const f = tem ? fracao(mod, param, valor) : null;
  const txt = tem ? mostrar(mod, param, valor) : 'padrão';
  const unidade = c.unidade && c.unidade !== 'semitons' ? c.unidade : c.unidade === 'semitons' ? 'st' : '';
  const bip = c.tipo === 'num' && c.bipolar;
  const [editando, setEditando] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const arraste = useRef<{ y: number; v: Valor; px: number; moveu: boolean } | null>(null);
  const idCap = useId();

  const passos = c.tipo === 'lista' ? c.opcoes.length - 1 : Math.round((c.max - c.min) / c.passo);
  const pxPorPasso = Math.min(16, Math.max(1.5, 220 / passos));
  const mudar = (v: Valor | undefined) => onChange?.(v);
  const daqui = () => (tem ? valor! : valorInicial(mod, param));

  // roda do mouse: precisa de listener não-passivo para não rolar a página
  useEffect(() => {
    const el = ref.current;
    if (!el || !onChange) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      onChange(ajustar(mod, param, daqui(), e.deltaY < 0 ? 1 : -1));
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  });

  const svg = (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle className="k-tampa" cx="50" cy="50" r="27" />
      <path className="k-trilho" d={arco(A0, A0 + SW)} />
      {f !== null && (() => {
        const a = A0 + SW * f;
        const [x, y] = pt(a);
        return (
          <>
            <path className="k-valor" d={arco(bip ? 270 : A0, a)} />
            <circle className="k-ponto" cx={x} cy={y} r="5" />
          </>
        );
      })()}
      <text x="50" y={txt.length > 4 ? 55 : 57} className={'k-txt' + (txt.length > 4 ? ' pequeno' : '')}>{txt}</text>
    </svg>
  );
  const legenda = (
    <span className="k-legenda" id={idCap}>
      {param}{unidade && tem ? <small> {unidade}</small> : null}
    </span>
  );
  const cls = 'knob' + (tem ? '' : ' k-padrao') + (marcado ? ' k-marcado' : '') + (erro ? ' k-erro' : '');

  if (!onChange) {
    return (
      <figure className={cls} role="img" aria-label={`${param}: ${tem ? txt + (unidade ? ' ' + unidade : '') : 'deixe no padrão'}`}>
        {svg}
        <figcaption>{legenda}</figcaption>
      </figure>
    );
  }

  const aria = c.tipo === 'lista'
    ? { 'aria-valuemin': 0, 'aria-valuemax': c.opcoes.length - 1, 'aria-valuenow': tem ? Math.max(0, c.opcoes.indexOf(String(valor))) : undefined }
    : { 'aria-valuemin': c.min, 'aria-valuemax': c.max, 'aria-valuenow': tem && typeof valor === 'number' ? valor : undefined };

  return (
    <div className={cls + ' editavel'}>
      <div
        ref={ref}
        className="k-alvo"
        role="slider"
        tabIndex={0}
        aria-labelledby={idCap}
        aria-valuetext={tem ? txt + (unidade ? ' ' + unidade : '') : 'padrão do modelo'}
        {...aria}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          arraste.current = { y: e.clientY, v: daqui(), px: pxPorPasso, moveu: false };
        }}
        onPointerMove={(e) => {
          const a = arraste.current;
          if (!a) return;
          const px = e.shiftKey ? a.px * 4 : a.px;
          const n = Math.round((a.y - e.clientY) / px);
          if (n === 0 && !a.moveu) return;
          a.moveu = true;
          mudar(ajustar(mod, param, a.v, n));
        }}
        onPointerUp={() => { arraste.current = null; }}
        onPointerCancel={() => { arraste.current = null; }}
        onDoubleClick={() => setEditando(true)}
        onKeyDown={(e) => {
          const k = e.key;
          const grande = e.shiftKey ? 10 : 1;
          let v: Valor | undefined | null = null;
          if (k === 'ArrowUp' || k === 'ArrowRight') v = ajustar(mod, param, daqui(), grande);
          else if (k === 'ArrowDown' || k === 'ArrowLeft') v = ajustar(mod, param, daqui(), -grande);
          else if (k === 'PageUp') v = ajustar(mod, param, daqui(), 10);
          else if (k === 'PageDown') v = ajustar(mod, param, daqui(), -10);
          else if (k === 'Home') v = c.tipo === 'lista' ? c.opcoes[0] : c.min;
          else if (k === 'End') v = c.tipo === 'lista' ? c.opcoes[c.opcoes.length - 1] : c.max;
          else if (k === 'Enter') { e.preventDefault(); setEditando(true); return; }
          else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); mudar(undefined); return; }
          else return;
          e.preventDefault();
          mudar(v);
        }}
      >
        {svg}
      </div>
      {legenda}
      {editando && (
        <EditarValor
          mod={mod} param={param} valor={daqui()}
          onFechar={(v) => { setEditando(false); if (v !== null) mudar(v); ref.current?.focus(); }}
        />
      )}
    </div>
  );
}

function EditarValor({ mod, param, valor, onFechar }: { mod: Modulo; param: string; valor: Valor; onFechar: (v: Valor | undefined | null) => void }) {
  const c = controleDe(mod, param);
  const [s, setS] = useState(String(valor));
  const caixa = useRef<HTMLFormElement>(null);
  const fechar = useRef(onFechar);
  fechar.current = onFechar;
  useEffect(() => {
    caixa.current?.querySelector<HTMLElement>('input,select')?.focus();
    const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) fechar.current(null); };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, []);
  const confirmar = () => {
    if (c.tipo === 'lista') return onFechar(s);
    const n = Number(s.replace(',', '.'));
    onFechar(Number.isFinite(n) ? limitar(c, n) : null);
  };
  return (
    <form
      ref={caixa}
      className="k-editar"
      onSubmit={(e) => { e.preventDefault(); confirmar(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onFechar(null); } }}
    >
      {c.tipo === 'lista' ? (
        <select name={param} aria-label={param} value={s} onChange={(e) => setS(e.target.value)}>
          {c.opcoes.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input name={param} aria-label={`${param} (${c.min} a ${c.max})`} inputMode="decimal" value={s}
          onChange={(e) => setS(e.target.value)} autoComplete="off" />
      )}
      <div className="k-editar-botoes">
        <button type="submit" className="btn primario">OK</button>
        <button type="button" className="btn" onClick={() => onFechar(undefined)}>Padrão</button>
      </div>
    </form>
  );
}
