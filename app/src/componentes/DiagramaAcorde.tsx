import type { Acorde } from '../medir/roteiro';

/** Diagrama de acorde: linhas em pé = cordas (Mi grave → mi agudo); ● com número = dedo; ○ = solta; ✕ = não toca. */
export function DiagramaAcorde({ a }: { a: Acorde }) {
  const usadas = a.casas.filter((c) => c > 0);
  const ini = !usadas.length || Math.max(...usadas) <= 4 ? 1 : Math.min(...usadas);
  const W = 150, H = 196, x0 = 26, y0 = 46, dx = 20, dy = 30;
  return (
    <svg className="acorde" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Acorde ${a.nome}`}>
      <text x={W / 2} y={20} textAnchor="middle" fontSize={20} fontWeight={700} fill="currentColor">{a.nome}</text>
      {ini === 1
        ? <rect x={x0} y={y0 - 4} width={dx * 5} height={5} fill="currentColor" />
        : <text x={x0 - 12} y={y0 + dy / 2 + 5} textAnchor="end" fontSize={12} fill="currentColor">{ini}ª</text>}
      {[0, 1, 2, 3, 4, 5].map((k) => <line key={'c' + k} x1={x0 + k * dx} y1={y0} x2={x0 + k * dx} y2={y0 + 4 * dy} stroke="currentColor" strokeWidth={1.5} />)}
      {[0, 1, 2, 3, 4].map((k) => <line key={'t' + k} x1={x0} y1={y0 + k * dy} x2={x0 + 5 * dx} y2={y0 + k * dy} stroke="currentColor" strokeWidth={1.5} />)}
      {a.casas.map((c, k) => {
        const x = x0 + k * dx;
        if (c < 0) return <text key={k} x={x} y={y0 - 11} textAnchor="middle" fontSize={14} fill="var(--erro)">✕</text>;
        if (c === 0) return <circle key={k} cx={x} cy={y0 - 15} r={5.5} fill="none" stroke="currentColor" strokeWidth={2} />;
        const y = y0 + (c - ini + 0.5) * dy;
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={9} fill="var(--led-blue)" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize={12} fill="#fff" fontWeight={700}>{a.dedos[k] || ''}</text>
          </g>
        );
      })}
      {'EADGBe'.split('').map((n, k) => <text key={'n' + k} x={x0 + k * dx} y={y0 + 4 * dy + 18} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.7}>{n}</text>)}
    </svg>
  );
}
