// Carrega presets + estado da API local e oferece funções para gravar.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ArquivoPresets, BaseDB, Estado, Preset } from '../shared/tipos';
import type { Problema } from '../shared/validar';
import baseJson from '../../docs/base-de-dados/mk300-v076.json';

export const BASE = baseJson as unknown as BaseDB;

export interface RespostaSalvar { ok: boolean; erro?: string; problemas?: Problema[]; fichas?: string[] }

interface Ctx {
  arq: ArquivoPresets | null;
  estado: Estado;
  base: BaseDB;
  erro: string | null;
  porSlot: Map<number, Preset>;
  salvarPreset: (p: Preset) => Promise<RespostaSalvar>;
  apagarPreset: (slot: number) => Promise<RespostaSalvar>;
  /** volta a última mudança dos presets (diário em presets/historico/mudancas.jsonl) */
  desfazer: () => Promise<RespostaSalvar>;
  mudarEstado: (f: (e: Estado) => Estado) => void;
  estadoSalvo: 'ok' | 'salvando' | 'erro';
  recarregar: () => void;
}

const vazio: Estado = { versao: 1, situacao: {}, passos: {}, notas: {}, pendencias: {} };
const Contexto = createContext<Ctx | null>(null);

/** Chama a API local e devolve o JSON com `ok` (falha de rede vira { ok: false, erro }). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function pedir<T = any>(url: string, init?: RequestInit): Promise<T & { ok: boolean; erro?: string }> {
  try {
    const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
    const j = await r.json().catch(() => ({ erro: 'Resposta inválida do servidor local.' }));
    return { ok: r.ok, ...j };
  } catch {
    return { ok: false, erro: 'Não consegui falar com o app. Ele está rodando (start)?' } as T & { ok: boolean; erro?: string };
  }
}

export function DadosProvider({ children }: { children: ReactNode }) {
  const [arq, setArq] = useState<ArquivoPresets | null>(null);
  const [estado, setEstado] = useState<Estado>(vazio);
  const [erro, setErro] = useState<string | null>(null);
  const [estadoSalvo, setEstadoSalvo] = useState<'ok' | 'salvando' | 'erro'>('ok');
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  const timer = useRef<number | undefined>(undefined);

  const recarregar = useCallback(() => {
    pedir('/api/dados')
      .then((j) => {
        if (!j.ok) throw new Error(j.erro);
        setArq(j.presets);
        setEstado({ ...vazio, ...j.estado });
        setErro(null);
      })
      .catch((e) => setErro('Não consegui ler os presets: ' + (e as Error).message + '. O app está rodando pelo start?'));
  }, []);
  useEffect(recarregar, [recarregar]);

  const salvarPreset = useCallback(async (p: Preset) => {
    const j = await pedir('/api/presets/' + p.slot, { method: 'PUT', body: JSON.stringify(p) });
    if (j.ok) setArq(j.arquivo);
    return j as RespostaSalvar;
  }, []);
  const apagarPreset = useCallback(async (slot: number) => {
    const j = await pedir('/api/presets/' + slot, { method: 'DELETE' });
    if (j.ok) setArq(j.arquivo);
    return j as RespostaSalvar;
  }, []);

  const desfazer = useCallback(async () => {
    const j = await pedir('/api/historico/desfazer', { method: 'POST' });
    if (j.ok) setArq(j.arquivo);
    return j as RespostaSalvar;
  }, []);

  // o estado (situação, passos, anotações) é gravado 400 ms depois da última mudança, em fila
  const mudarEstado = useCallback((f: (e: Estado) => Estado) => {
    setEstado((atual) => {
      const novo = f(atual);
      window.clearTimeout(timer.current);
      setEstadoSalvo('salvando');
      timer.current = window.setTimeout(() => {
        fila.current = fila.current.then(() =>
          pedir('/api/estado', { method: 'PUT', body: JSON.stringify(novo) })
            .then((j) => setEstadoSalvo(j.ok ? 'ok' : 'erro'))
            .catch(() => setEstadoSalvo('erro')),
        );
      }, 400);
      return novo;
    });
  }, []);

  const porSlot = useMemo(() => new Map((arq?.presets ?? []).map((p) => [p.slot, p])), [arq]);

  const valor = useMemo<Ctx>(
    () => ({ arq, estado, base: BASE, erro, porSlot, salvarPreset, apagarPreset, desfazer, mudarEstado, estadoSalvo, recarregar }),
    [arq, estado, erro, porSlot, salvarPreset, apagarPreset, desfazer, mudarEstado, estadoSalvo, recarregar],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDados() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useDados fora do DadosProvider');
  return c;
}
