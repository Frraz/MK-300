import { useEffect, useRef, useState } from 'react';
import type { Motor } from '../medir/audio';

const MIN = -66;
const pct = (d: number) => Math.max(0, Math.min(100, ((d - MIN) / -MIN) * 100));
const dB = (x: number) => 20 * Math.log10(x + 1e-9);

/** Medidor ao vivo da entrada USB: barra de RMS, marca do pico (segura 1,5 s) e a faixa-alvo. */
export function Medidor({ motor, alvo }: { motor: Motor | null; alvo?: [number, number] }) {
  const [n, setN] = useState({ rms: -120, pico: -120, segura: -120 });
  const seg = useRef({ v: -120, t: 0 });
  useEffect(() => {
    if (!motor) return;
    let ult = 0;
    return motor.ouvir((x) => {
      const agora = performance.now();
      const p = dB(x.pico);
      if (p >= seg.current.v || agora - seg.current.t > 1500) seg.current = { v: p, t: agora };
      if (agora - ult < 60) return;
      ult = agora;
      setN({ rms: dB(x.rms), pico: p, segura: seg.current.v });
    });
  }, [motor]);
  const estado = !motor ? 'desligado' : n.segura > -1 ? 'estouro' : alvo && n.segura >= alvo[0] && n.segura <= alvo[1] ? 'bom' : '';
  return (
    <div className={'vu ' + estado} role="meter" aria-label="Nível da entrada USB da MK300" aria-valuemin={MIN} aria-valuemax={0} aria-valuenow={Math.round(n.segura)}>
      <div className="vu-trilho">
        {alvo && <span className="vu-alvo" style={{ left: pct(alvo[0]) + '%', width: pct(alvo[1]) - pct(alvo[0]) + '%' }} />}
        <span className="vu-rms" style={{ width: pct(n.rms) + '%' }} />
        <span className="vu-pico" style={{ left: pct(n.segura) + '%' }} />
      </div>
      <div className="vu-escala" aria-hidden="true">
        {[-60, -48, -36, -24, -12, -6, 0].map((d) => <span key={d} style={{ left: pct(d) + '%' }}>{d}</span>)}
      </div>
      <p className="vu-txt">
        {!motor ? 'Desconectado' : n.segura < -100 ? 'Silêncio' : <>Pico <b>{n.segura.toFixed(1)}</b> dBFS{estado === 'estouro' && ' · estourando!'}{estado === 'bom' && ' · na faixa'}</>}
      </p>
    </div>
  );
}
