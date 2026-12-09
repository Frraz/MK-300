import type { Modulo } from '../../shared/tipos';

// Ícones próprios dos módulos (traço, mesma família visual dos ícones lucide).
const D: Record<Modulo, string> = {
  WAH: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M10 7h4M10 10h4M10 13h4M10 16h4"/>',
  FX: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/>',
  GATE: '<path d="M3 15h4l2-8 2 12 2-6h8"/>',
  DS: '<circle cx="7" cy="9" r="1.6"/><circle cx="12" cy="9" r="1.6"/><circle cx="17" cy="9" r="1.6"/><circle cx="7" cy="15" r="1.6"/><circle cx="12" cy="15" r="1.6"/><circle cx="17" cy="15" r="1.6"/>',
  AMP: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="16" cy="12" r="1.3"/>',
  CAB: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="9" r="2.5"/><circle cx="12" cy="16" r="2.5"/>',
  EQ: '<path d="M6 4v16M12 4v16M18 4v16"/><circle cx="6" cy="14" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="18" cy="15" r="2"/>',
  MOD: '<circle cx="10" cy="12" r="6"/><circle cx="14" cy="12" r="6"/>',
  REV: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9" stroke-dasharray="2 2.5"/>',
  DLY: '<circle cx="7" cy="12" r="4.5"/><circle cx="14" cy="12" r="3.2" stroke-dasharray="2 2"/><circle cx="19.5" cy="12" r="2" stroke-dasharray="1.5 1.5"/>',
  VOL: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M10 15h4M10 18h4"/>',
};

export function IconeModulo({ mod, tamanho = 18 }: { mod: Modulo; tamanho?: number }) {
  return (
    <svg className="icone-mod" width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: D[mod] }} />
  );
}
