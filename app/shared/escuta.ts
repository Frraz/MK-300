// Aba Escutar: tipos do manifesto (referencias/medidas/escuta.json) e contas sem navegador (testáveis).
import { lufs, pico, type Audio } from './analise-audio.ts';

export interface RefTrecho { chave: string; musica: string; versao: string; trecho: string; crest: number; guitarra: string; mix: string; resto: string; /** pedaço curto (s) para os duelos (varrer.py prever) */ curto?: { inicio: number; duracao: number }; /** o servidor preenche: false = o áudio não está neste PC */ temAudio?: boolean }
export interface VersaoBancada { slot: number; nome: string; letra: string; ajuste: string; distancia: number | null; crest: number; arquivo: string; /** frase seca tocada (referencias/frases.py); sem ela, é o seu DI */ frase?: string; /** versão menos música, em dB, nas FAIXAS_DUELO (varrer.py prever) */ diferenca?: number[]; /** é o preset como está hoje na pedaleira */ hoje?: boolean; temAudio?: boolean }
export interface AlvoEscuta {
  slot: number;
  nome: string;
  alvoCrest: number | null;
  /** pergunta de gosto, sem música para comparar: "de qual você gosta mais?" */
  gosto?: boolean;
  /** o vencedor enfrenta o próximo (N sons = N−1 perguntas), em vez de todos contra todos. Empate: fica o preset de hoje (`hoje`) */
  eliminatoria?: boolean;
  referencias: RefTrecho[];
  versoes: VersaoBancada[];
  atual: { slot: number; arquivo: string; crest: number; distancia: number | null; temAudio?: boolean } | null;
}
export interface Manifesto { gerado: string | null; alvos: AlvoEscuta[] }

/** Uma nota sua, como fica em meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json. */
export interface Avaliacao {
  alvo: number;
  /** o que foi escutado: "ref:<chave>/<trecho>", "slot:75" (versão da bancada), "slot:99/solo-cantado/g65-t50" (versão, frase e ajuste) ou "atual:26" */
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

/** "Qual parece mais com a música: 1 ou 2?" Fica no campo `duelos` do arquivo do dia. */
export type Escolha = '1' | '2' | 'nao-sei';
export interface Duelo { alvo: number; lado1: string; lado2: string; escolha: Escolha; quando?: string }

/** Algo que dá para tocar e avaliar: uma versão da bancada ou o preset atual. */
export interface Candidato { real: string; nome: string; arquivo: string; temAudio: boolean }

/** Volume igual para todos (LUFS), sem passar do pico de −1 dBFS: o mais alto não "ganha" só por ser mais alto. */
export const LUFS_ESCUTA = -20;
export function ganhoIgualado(a: Audio, alvo = LUFS_ESCUTA): number {
  const l = lufs(a);
  if (!Number.isFinite(l)) return 0;
  const g = alvo - l;
  const teto = -1 - pico(a); // pico() já vem em dBFS
  return Math.min(g, teto);
}

/** O alvo dá para comparar agora? (a guitarra da música e pelo menos uma versão estão neste PC) */
export const pronto = (a: AlvoEscuta) => (a.gosto || a.referencias.some((r) => r.temAudio !== false)) && a.versoes.some((v) => v.temAudio !== false);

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
  const lista: Candidato[] = alvo.versoes.map((v) => ({ real: realDe(v), nome: `${v.letra} · ${v.nome}`, arquivo: v.arquivo, temAudio: v.temAudio !== false }));
  if (alvo.atual) lista.push({ real: `atual:${alvo.slot}`, nome: `Seu preset atual (${String(alvo.slot).padStart(3, '0')})`, arquivo: alvo.atual.arquivo, temAudio: alvo.atual.temAudio !== false });
  if (!cego) return lista.map((c) => ({ ...c, rotulo: c.nome }));
  return embaralhar(lista, semente + alvo.slot).map((c, i) => ({ ...c, rotulo: `X${i + 1}` }));
}

// ------------------------------------------------------------------ duelos

/** O que foi escutado, por extenso: versão, frase e ajuste. */
export const realDe = (v: VersaoBancada) => `slot:${v.slot}` + (v.frase ? `/${v.frase}/${v.ajuste}` : '');

const chavePar = (a: string, b: string) => [a, b].sort().join('|');

/** Todos os pares, sem repetir, em ordem e lados sorteados. */
export function montarDuelos(reais: string[], semente: number): { lado1: string; lado2: string }[] {
  const pares = reais.flatMap((a, i) => reais.slice(i + 1).map((b) => [a, b]));
  return embaralhar(pares, semente).map((p, i) => {
    const [lado1, lado2] = embaralhar(p, semente + 7919 * (i + 1));
    return { lado1, lado2 };
  });
}

/** Os duelos já respondidos destas versões (o último de cada par vale). */
export function respondidos(duelos: Duelo[], alvo: number, reais: string[]): Duelo[] {
  const m = new Map<string, Duelo>();
  for (const d of duelos) if (d.alvo === alvo && reais.includes(d.lado1) && reais.includes(d.lado2)) m.set(chavePar(d.lado1, d.lado2), d);
  return [...m.values()];
}

/** Os pares que ainda faltam responder. */
export function faltam(pares: { lado1: string; lado2: string }[], feitos: Duelo[]) {
  const ja = new Set(feitos.map((d) => chavePar(d.lado1, d.lado2)));
  return pares.filter((p) => !ja.has(chavePar(p.lado1, p.lado2)));
}

/** Dá para fazer os duelos deste alvo? Todas as versões tocam a mesma frase e estão neste PC, e há música (ou é pergunta de gosto). */
export const temDuelos = (a: AlvoEscuta) => a.versoes.length > 1 && a.versoes.every((v) => v.frase && v.temAudio !== false)
  && (!!a.gosto || (!!a.referencias[0] && a.referencias[0].temAudio !== false));

/** Eliminatória: a disputa em aberto (null se acabou), quantas já foram e quem está ganhando. A ordem é sorteada, mas fixa por alvo. */
export function eliminatoria(a: AlvoEscuta, duelos: Duelo[]): { par: { lado1: string; lado2: string } | null; feitas: number; total: number; campeao: string } {
  const ordem = embaralhar(a.versoes, a.slot * 7919 + 1);
  let campeao = ordem[0];
  for (let i = 1; i < ordem.length; i++) {
    const novo = ordem[i], reais = [realDe(campeao), realDe(novo)];
    const d = respondidos(duelos, a.slot, reais)[0];
    if (!d) {
      const [lado1, lado2] = embaralhar(reais, a.slot * 104729 + i);
      return { par: { lado1, lado2 }, feitas: i - 1, total: ordem.length - 1, campeao: realDe(campeao) };
    }
    const venceu = d.escolha === 'nao-sei' ? (novo.hoje ? reais[1] : reais[0]) : d.escolha === '1' ? d.lado1 : d.lado2;
    if (venceu === reais[1]) campeao = novo;
  }
  return { par: null, feitas: ordem.length - 1, total: ordem.length - 1, campeao: realDe(campeao) };
}

/** Ainda há pergunta em aberto neste alvo? */
export function emAberto(a: AlvoEscuta, duelos: Duelo[]): boolean {
  if (!temDuelos(a)) return false;
  if (a.eliminatoria) return eliminatoria(a, duelos).par !== null;
  const reais = a.versoes.map(realDe);
  return respondidos(duelos, a.slot, reais).length < (reais.length * (reais.length - 1)) / 2;
}

/** O próximo alvo com pergunta sem resposta, depois do atual (dá a volta na lista). */
export function proximoAlvo(alvos: AlvoEscuta[], duelos: Duelo[], atual: number): AlvoEscuta | null {
  const i = alvos.findIndex((a) => a.slot === atual);
  return [...alvos.slice(i + 1), ...alvos.slice(0, Math.max(i, 0))].find((a) => emAberto(a, duelos)) ?? null;
}

/** Vitória = 1 ponto, "não sei" = meio para cada lado. Da mais parecida para a menos. */
export function placar(reais: string[], feitos: Duelo[]): { real: string; pontos: number }[] {
  const pts = new Map(reais.map((r) => [r, 0]));
  const soma = (r: string, n: number) => pts.set(r, (pts.get(r) ?? 0) + n);
  for (const d of feitos) {
    if (d.escolha === 'nao-sei') { soma(d.lado1, 0.5); soma(d.lado2, 0.5); } else soma(d.escolha === '1' ? d.lado1 : d.lado2, 1);
  }
  return [...pts].map(([real, pontos]) => ({ real, pontos })).sort((a, b) => b.pontos - a.pontos);
}

/** As 6 faixas de referencias/medida_notas.py: [o que se ouve quando falta, quando sobra]. */
const FAIXAS_DUELO: [string, string][] = [
  ['falta corpo (som fino)', 'sobra grave (som gordo)'],
  ['falta médio-grave (som magro)', 'sobra médio-grave (som embolado)'],
  ['falta médio (a guitarra some)', 'sobra médio (som anasalado)'],
  ['falta médio-agudo (som apagado)', 'sobra médio-agudo (som estridente)'],
  ['falta agudo (som abafado)', 'sobra agudo (som ardido)'],
  ['falta brilho', 'sobra chiado'],
];
export const LIMITE_FAIXA = 4; // dB: menos que isso não vira frase
export function emPalavras(diferenca: number[] | undefined): string {
  if (!diferenca) return '';
  const f = diferenca.map((d, i) => ({ d, t: FAIXAS_DUELO[i]?.[d < 0 ? 0 : 1] })).filter((x) => x.t && Math.abs(x.d) >= LIMITE_FAIXA)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3).map((x) => x.t);
  return f.length ? f.join('; ') : 'bem perto da música em todas as faixas';
}
