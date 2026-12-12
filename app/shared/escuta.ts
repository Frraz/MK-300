// Aba Escutar: tipos do manifesto (referencias/medidas/escuta.json) e contas sem navegador (testáveis).
import { lufs, pico, type Audio } from './analise-audio.ts';

export interface RefTrecho { chave: string; musica: string; versao: string; trecho: string; crest: number; guitarra: string; mix: string; resto: string }
export interface VersaoBancada { slot: number; nome: string; letra: string; ajuste: string; distancia: number | null; crest: number; arquivo: string }
export interface AlvoEscuta {
  slot: number;
  nome: string;
  alvoCrest: number | null;
  referencias: RefTrecho[];
  versoes: VersaoBancada[];
  atual: { slot: number; arquivo: string; crest: number; distancia: number | null } | null;
}
export interface Manifesto { gerado: string | null; alvos: AlvoEscuta[] }

/** Uma nota sua, como fica em meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json. */
export interface Avaliacao {
  alvo: number;
  /** o que foi escutado: "ref:<chave>/<trecho>", "slot:75" (versão da bancada) ou "atual:26" */
  real: string;
  /** o nome que aparecia na tela (no modo às cegas: "X1", "X2"…) */
  rotulo: string;
  cego: boolean;
  nota: number | null;
  ganho?: 'pouco' | 'certo' | 'muito' | null;
  grave?: 'pouco' | 'certo' | 'muito' | null;
  medio?: 'pouco' | 'certo' | 'muito' | null;
  agudo?: 'pouco' | 'certo' | 'muito' | null;
  marcas?: string[];
  texto?: string;
  quando?: string;
}

/** Algo que dá para tocar e avaliar: uma versão da bancada ou o preset atual. */
export interface Candidato { real: string; nome: string; arquivo: string }

/** Volume igual para todos (LUFS), sem passar do pico de −1 dBFS: o mais alto não "ganha" só por ser mais alto. */
export const LUFS_ESCUTA = -20;
export function ganhoIgualado(a: Audio, alvo = LUFS_ESCUTA): number {
  const l = lufs(a);
  if (!Number.isFinite(l)) return 0;
  const g = alvo - l;
  const teto = -1 - pico(a); // pico() já vem em dBFS
  return Math.min(g, teto);
}

/** Embaralha de forma repetível (mesma semente → mesma ordem), para o modo às cegas. */
export function embaralhar<T>(lista: T[], semente: number): T[] {
  const out = [...lista];
  let s = (semente >>> 0) || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Versões da bancada + o preset atual, na ordem do manifesto (às cegas: embaralhadas e chamadas X1, X2…). */
export function candidatos(alvo: AlvoEscuta, cego: boolean, semente: number): (Candidato & { rotulo: string })[] {
  const lista: Candidato[] = alvo.versoes.map((v) => ({ real: `slot:${v.slot}`, nome: `${v.letra} · ${v.nome}`, arquivo: v.arquivo }));
  if (alvo.atual) lista.push({ real: `atual:${alvo.slot}`, nome: `Seu preset atual (${String(alvo.slot).padStart(3, '0')})`, arquivo: alvo.atual.arquivo });
  if (!cego) return lista.map((c) => ({ ...c, rotulo: c.nome }));
  return embaralhar(lista, semente + alvo.slot).map((c, i) => ({ ...c, rotulo: `X${i + 1}` }));
}
