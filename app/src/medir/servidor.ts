// Conversa com /api/medicao (arquivos em medicao/).
import { lerWav, type Audio } from '../../shared/analise-audio';
import type { Calibracao, CapacidadesMidi, PerfilGuitarra, Sessao } from '../../shared/medicao';

export interface EstadoMedicao {
  dis: string[];
  sessoes: { nome: string; medidas: boolean; wavs: number }[];
  calibracao: Calibracao | null;
  perfil: PerfilGuitarra | null;
  /** o que o teste dos comandos descobriu (medicao/pedaleira-midi.json) */
  pedaleira?: CapacidadesMidi | null;
  /** sessões do diário de diagnóstico, a mais nova primeiro */
  diagnosticos?: string[];
}

async function ok(r: Response) {
  if (r.ok) return r;
  const j = await r.json().catch(() => ({}));
  throw new Error(j.erro || `Falha no servidor local (${r.status}).`);
}

export async function estadoMedicao(): Promise<EstadoMedicao> {
  return (await ok(await fetch('/api/medicao/estado'))).json();
}

export async function guardar(caminho: string, dados: ArrayBuffer | string | object) {
  const corpo = dados instanceof ArrayBuffer || typeof dados === 'string' ? dados : JSON.stringify(dados, null, 1) + '\n';
  await ok(await fetch('/api/medicao/arquivo?caminho=' + encodeURIComponent(caminho), { method: 'PUT', body: corpo }));
}

export async function lerAudio(caminho: string): Promise<Audio> {
  const r = await ok(await fetch('/api/medicao/arquivo?caminho=' + encodeURIComponent(caminho)));
  return lerWav(await r.arrayBuffer());
}

export async function lerSessao(nome: string): Promise<Sessao | null> {
  const r = await fetch('/api/medicao/arquivo?caminho=' + encodeURIComponent(`sessoes/${nome}/medidas.json`));
  return r.ok ? r.json() : null;
}

export async function prepararSistema(): Promise<{ sistema: string; feito: string[]; avisos: string[] }> {
  return (await ok(await fetch('/api/medicao/preparar', { method: 'POST' }))).json();
}

/** "2026-12-12-14h05" */
export function carimbo(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}h${p(d.getMinutes())}`;
}
