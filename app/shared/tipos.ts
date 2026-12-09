// Tipos compartilhados entre o app (navegador) e o servidor local (plugin do Vite).

export type Modulo = 'WAH' | 'FX' | 'GATE' | 'DS' | 'AMP' | 'CAB' | 'EQ' | 'MOD' | 'REV' | 'DLY' | 'VOL';
export type Valor = number | string;
export type Situacao = 'montar' | 'montado' | 'aprovado';
export type StatusParam = 'tela' | 'aparelho' | 'oficial' | 'duvida';

export interface BlocoPreset {
  on: boolean;
  modelo?: string;
  p?: Record<string, Valor>;
}

export interface Fonte { t: string; u: string }

export interface Preset {
  slot: number;
  nome: string;
  led: string;
  categoria: string;
  tags?: string[];
  resumo: string;
  referencia?: string;
  afinacao?: string;
  musica?: { titulo: string; artista: string };
  vol: number;
  pan: string;
  bpm: number;
  modulos: Record<Modulo, BlocoPreset>;
  controles?: Record<string, string>;
  porque: string[];
  ajustes?: [string, string][];
  fontes?: Fonte[];
}

export interface Categoria { nome: string; cor: string; desc: string }
export interface Banco { categoria: string; titulo: string }

export interface ArquivoPresets {
  versao: number;
  atualizado: string;
  categorias: Record<string, Categoria>;
  bancos: Record<string, Banco>;
  controlesPadrao: Record<string, string>;
  presets: Preset[];
}

export interface Nota { id: string; data: string; texto: string }
export interface Estado {
  versao: number;
  situacao: Record<string, Situacao>;
  passos: Record<string, number[]>;
  notas: Record<string, Nota[]>;
  pendencias: Record<string, boolean>;
}

// ----- base de dados V076 (docs/base-de-dados/mk300-v076.json) -----
export interface ModeloDB {
  tela: string;
  nome: string;
  n?: number;
  tipo?: string;
  referencia?: string;
  base?: string;
  params: string[];
  ps: StatusParam;
  padrao?: string;
  nota?: string;
  faixas?: Record<string, string>;
  ordem: number;
}
export interface ModuloDB {
  status: string;
  nota?: string;
  modelos: ModeloDB[];
  paramsComuns?: string[];
  paramsComunsNota?: string;
  contagem: number;
}
export interface BaseDB {
  firmware: string;
  data: string;
  ordemCadeia: Modulo[];
  porPreset: { nome: string; faixa: string; status: string }[];
  modulos: Record<Modulo, ModuloDB>;
  global: { status: string; secoes: { titulo: string; itens: string[] }[] };
}

export const ORDEM: Modulo[] = ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB', 'EQ', 'MOD', 'REV', 'DLY', 'VOL'];
export const ORDEM_CONTROLES = ['Pedal 1 A', 'Pedal 1 B', 'KNOB1', 'KNOB2', 'KNOB3', 'CtrlA', 'CtrlB'];
export const LEDS = ['azul', 'verde', 'vermelho', 'roxo', 'laranja', 'ciano'] as const;
