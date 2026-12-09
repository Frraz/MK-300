// Editor de preset: knobs que mexem, troca de modelo, validação V076 ao vivo, desfazer e salvar em arquivo.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Save, Undo2, X, Power, Replace, Plus, Trash2, TriangleAlert, CircleAlert, CircleCheck, Search } from 'lucide-react';
import type { BlocoPreset, Modulo, Preset, Valor } from '../../shared/tipos';
import { LEDS, ORDEM, ORDEM_CONTROLES } from '../../shared/tipos';
import { bancoDe, ehFabrica, pad3 } from '../../shared/formato';
import { controlesEfetivos, controlesParaMostrar } from '../../shared/dzh-mapa';
import { validarPreset, temErro, type Problema } from '../../shared/validar';
import { useDados } from '../dados';
import { Knob } from '../componentes/Knob';
import { Barra, Cadeia, Carregando, SeloPS, Visor, Vazio } from '../componentes/Pecas';
import { IconeModulo } from '../componentes/IconeModulo';
import { MODNOME, casa, clonar, corLed, modeloDe, panFracao } from '../util';
import { AJUDA_BARRAS, bpmFracao } from './PresetVer';

function presetEmBranco(slot: number, categoria: string): Preset {
  const modulos = Object.fromEntries(ORDEM.map((m) => [m, { on: false } as BlocoPreset])) as Preset['modulos'];
  modulos.VOL = { on: true, modelo: 'VOL', p: { VOL: 100 } };
  return { slot, nome: '', led: 'azul', categoria, tags: [], resumo: '', vol: 60, pan: 'C', bpm: 120, modulos, controles: {}, porque: [], ajustes: [], fontes: [] };
}

const PANS = ['C', ...Array.from({ length: 10 }, (_, i) => 'L' + (i + 1) * 5), ...Array.from({ length: 10 }, (_, i) => 'R' + (i + 1) * 5)];

export function Editor({ novo }: { novo?: boolean }) {
  const { arq, base, porSlot, salvarPreset } = useDados();
  const { slot: slotUrl } = useParams();
  const [qs] = useSearchParams();
  const nav = useNavigate();

  // ponto de partida
  const inicial = useMemo<{ p: Preset; original: Preset | null } | null>(() => {
    if (!arq) return null;
    if (!novo) {
      const p = porSlot.get(Number(slotUrl));
      return p ? { p: clonar(p), original: p } : null;
    }
    const livre = (desde: number) => { for (let s = Math.max(9, desde); s <= 160; s++) if (!porSlot.has(s)) return s; return 160; };
    const pedido = Number(qs.get('slot'));
    const de = porSlot.get(Number(qs.get('de')));
    const slot = pedido && !porSlot.has(pedido) ? pedido : livre(de ? de.slot + 1 : 9);
    const catBanco = arq.bancos[String(bancoDe(slot))]?.categoria;
    const cat = catBanco ?? 'livre';
    // copiando: a categoria vem do banco de destino; num banco sem título, fica a do original (a fábrica vira "livre")
    if (de) return { p: { ...clonar(de), slot, nome: de.nome.slice(0, 8) + ' 2', categoria: catBanco && catBanco !== 'fabrica' ? catBanco : ehFabrica(de) ? 'livre' : de.categoria }, original: null };
    return { p: presetEmBranco(slot, cat === 'fabrica' ? 'livre' : cat), original: null };
    // o rascunho nasce uma vez; não recalcular quando arq muda depois de salvar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!arq, novo, slotUrl]);

  if (!arq) return <div className="pagina"><Carregando /></div>;
  if (!inicial) return <div className="pagina"><Vazio titulo="Preset não encontrado"><p><Link to="/presets">Voltar aos presets</Link></p></Vazio></div>;
  if (inicial.original && ehFabrica(inicial.original)) return <div className="pagina"><Vazio titulo="Presets de fábrica não são editados aqui"><p>Use <Link to={'/presets/novo?de=' + inicial.original.slot}>Duplicar</Link> para criar uma cópia sua.</p></Vazio></div>;
  return <EditorCorpo key={(novo ? 'n' : 'e') + inicial.p.slot} inicial={inicial.p} original={inicial.original} novo={!!novo}
    salvar={salvarPreset} ocupado={(s) => porSlot.has(s)} aoSalvar={(s) => nav('/presets/' + pad3(s), { replace: true })} base={base} arq={arq} />;
}

type Props = {
  inicial: Preset; original: Preset | null; novo: boolean; base: ReturnType<typeof useDados>['base']; arq: NonNullable<ReturnType<typeof useDados>['arq']>;
  salvar: ReturnType<typeof useDados>['salvarPreset']; ocupado: (s: number) => boolean; aoSalvar: (slot: number) => void;
};

function EditorCorpo({ inicial, original, novo, base, arq, salvar, ocupado, aoSalvar }: Props) {
  const [p, setP] = useState<Preset>(inicial);
  const [pilha, setPilha] = useState<Preset[]>([]);
  const ultimaChave = useRef<{ k: string; t: number }>({ k: '', t: 0 });
  const [modAtivo, setModAtivo] = useState<Modulo>(() => (inicial.modulos.AMP?.on ? 'AMP' : ORDEM.find((m) => inicial.modulos[m]?.on && m !== 'VOL') ?? 'AMP'));
  const [escolhendo, setEscolhendo] = useState<Modulo | null>(null);
  const [aviso, setAviso] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroServidor, setErroServidor] = useState<Problema[] | string | null>(null);
  const salvo = useRef(false);

  const sujo = JSON.stringify(p) !== JSON.stringify(inicial);
  const problemas = useMemo(() => {
    const l = validarPreset(base, p);
    if (novo && ocupado(p.slot)) l.unshift({ nivel: 'erro', msg: `O slot ${pad3(p.slot)} já tem um preset. Escolha um livre.` });
    if (!novo && original && p.slot !== original.slot) l.unshift({ nivel: 'erro', msg: 'O slot não muda na edição. Para mudar de lugar, use Duplicar e apague o antigo.' });
    return l;
  }, [p, base, novo, ocupado, original]);
  const erros = problemas.filter((x) => x.nivel === 'erro');
  const avisos = problemas.filter((x) => x.nivel === 'aviso');

  /** muda o rascunho; mudanças seguidas no mesmo controle (arrastar um knob) viram um só passo de desfazer */
  const pRef = useRef(p);
  pRef.current = p;
  const alterar = useCallback((f: (x: Preset) => Preset, chave = '') => {
    const atual = pRef.current;
    const agora = Date.now();
    const junta = chave && ultimaChave.current.k === chave && agora - ultimaChave.current.t < 900;
    ultimaChave.current = { k: chave, t: agora };
    if (!junta) setPilha((s) => [...s.slice(-99), atual]);
    const novo = f(clonar(atual));
    pRef.current = novo;
    setP(novo);
  }, []);
  const desfazer = useCallback(() => {
    if (!pilha.length) return;
    const anterior = pilha[pilha.length - 1];
    pRef.current = anterior;
    setP(anterior);
    setPilha(pilha.slice(0, -1));
    ultimaChave.current = { k: '', t: 0 };
  }, [pilha]);

  const bloqueio = useBlocker(({ currentLocation, nextLocation }) => sujo && !salvo.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!sujo) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', f);
    return () => window.removeEventListener('beforeunload', f);
  }, [sujo]);

  const fazerSalvar = useCallback(async () => {
    if (temErro(problemas) || salvando) return;
    setSalvando(true);
    setErroServidor(null);
    const limpo = limpar(p);
    const r = await salvar(limpo).catch((e) => ({ ok: false, erro: (e as Error).message } as { ok: boolean; erro?: string; problemas?: Problema[] }));
    setSalvando(false);
    if (r.ok) { salvo.current = true; aoSalvar(limpo.slot); }
    else setErroServidor(r.problemas?.length ? r.problemas : r.erro ?? 'Erro desconhecido.');
  }, [p, problemas, salvando, salvar, aoSalvar]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); fazerSalvar(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(alvo.tagName)) { e.preventDefault(); desfazer(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [fazerSalvar, desfazer]);

  useEffect(() => { if (!aviso) return; const t = window.setTimeout(() => setAviso(''), 5000); return () => window.clearTimeout(t); }, [aviso]);

  const m = p.modulos[modAtivo];
  const info = modeloDe(base, modAtivo, m.modelo);
  const probMod = (mod: Modulo) => problemas.filter((x) => x.mod === mod);

  function trocarModelo(mod: Modulo, tela: string) {
    const novoM = modeloDe(base, mod, tela)!;
    const antes = p.modulos[mod];
    const fora = Object.keys(antes.p ?? {}).filter((k) => !novoM.params.includes(k));
    alterar((x) => {
      const b = x.modulos[mod];
      b.modelo = tela;
      b.p = Object.fromEntries(Object.entries(b.p ?? {}).filter(([k]) => novoM.params.includes(k)));
      if (!antes.modelo) b.on = true;
      return x;
    });
    setEscolhendo(null);
    setAviso(`${mod}: ${tela}.` + (fora.length ? ` Saíram os ajustes que este modelo não tem: ${fora.join(', ')}.` : ''));
  }
  const mudarParam = (mod: Modulo, k: string, v: Valor | undefined) => alterar((x) => {
    const b = x.modulos[mod];
    b.p = { ...(b.p ?? {}) };
    if (v === undefined) delete b.p[k]; else b.p[k] = v;
    return x;
  }, mod + k);

  const params = info ? [...info.params, ...Object.keys(m.p ?? {}).filter((k) => !info.params.includes(k))] : Object.keys(m.p ?? {});
  const ctrl = controlesParaMostrar(p, arq.controlesPadrao);
  const efetivos = controlesEfetivos(p, arq.controlesPadrao);

  return (
    <div className="pagina editor" style={{ '--c': corLed(p.led) } as React.CSSProperties}>
      <div className="editor-barra" role="region" aria-label="Salvar">
        <Visor p={p} />
        <span className={'ed-status ' + (erros.length ? 'ruim' : avisos.length ? 'atencao' : 'bom')}>
          {erros.length ? <CircleAlert size={18} aria-hidden="true" /> : avisos.length ? <TriangleAlert size={18} aria-hidden="true" /> : <CircleCheck size={18} aria-hidden="true" />}
          {erros.length ? `${erros.length} erro${erros.length > 1 ? 's' : ''}` : avisos.length ? `${avisos.length} aviso${avisos.length > 1 ? 's' : ''}` : 'Tudo certo com a V076'}
          {sujo && <span className="ed-sujo">· não salvo</span>}
        </span>
        <div className="ed-botoes">
          <button type="button" className="btn" onClick={desfazer} disabled={!pilha.length} aria-keyshortcuts="Control+Z"><Undo2 size={18} aria-hidden="true" /> Desfazer</button>
          <Link to={original ? '/presets/' + pad3(original.slot) : '/presets'} className="btn"><X size={18} aria-hidden="true" /> {sujo ? 'Descartar' : 'Fechar'}</Link>
          <button type="button" className="btn primario" onClick={fazerSalvar} disabled={!!erros.length || salvando || (!sujo && !novo)} aria-keyshortcuts="Control+S">
            <Save size={18} aria-hidden="true" /> {salvando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </div>
      <p className="sr" role="status" aria-live="polite">{aviso}</p>
      {aviso && <div className="toast" aria-hidden="true">{aviso}</div>}

      <h1 className="editor-titulo">{novo ? 'Novo preset' : `Editar ${pad3(p.slot)} ${original?.nome ?? ''}`}</h1>

      {(problemas.length > 0 || erroServidor) && (
        <section className="problemas" aria-labelledby="pr-t">
          <h2 id="pr-t" className="sr">Problemas encontrados</h2>
          {typeof erroServidor === 'string' && <p className="prob erro">{erroServidor}</p>}
          <ul>
            {(Array.isArray(erroServidor) ? erroServidor : problemas).map((x, n) => (
              <li key={n} className={'prob ' + x.nivel}>
                {x.nivel === 'erro' ? <CircleAlert size={16} aria-hidden="true" /> : <TriangleAlert size={16} aria-hidden="true" />}
                {x.mod ? <button type="button" className="link" onClick={() => setModAtivo(x.mod!)}>{x.msg}</button> : <span>{x.msg}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="ed-cadeia" aria-labelledby="cd-t">
        <h2 id="cd-t" className="titulo-secao">Blocos <small>toque num bloco para editar</small></h2>
        <Cadeia p={p} onEscolher={setModAtivo} ativo={modAtivo} />
      </section>

      <section className={`ed-modulo m-${modAtivo}${m.on ? ' on' : ''}`} aria-labelledby="em-t">
        <header className="em-topo">
          <span className="cm-icone"><IconeModulo mod={modAtivo} /></span>
          <h2 id="em-t"><span className="cm-sigla">{modAtivo}</span> <span className="cm-desc">{MODNOME[modAtivo]}</span></h2>
          <button type="button" className={'interruptor' + (m.on ? ' on' : '')} role="switch" aria-checked={m.on} disabled={!m.modelo && !m.on}
            onClick={() => alterar((x) => { x.modulos[modAtivo].on = !x.modulos[modAtivo].on; return x; })}>
            <Power size={18} aria-hidden="true" /> {m.on ? 'Ligado' : 'Desligado'}
          </button>
          <button type="button" className="btn" onClick={() => setEscolhendo(modAtivo)}>
            <Replace size={18} aria-hidden="true" /> {m.modelo ? <><span className="sr">Trocar modelo: </span><span translate="no">{m.modelo}</span></> : 'Escolher modelo'}
          </button>
          {m.modelo && (
            <button type="button" className="btn-icone" aria-label={`Tirar o modelo do ${modAtivo}`} title="Tirar o modelo (bloco vazio)"
              onClick={() => alterar((x) => { x.modulos[modAtivo] = { on: false }; return x; })}><Trash2 size={18} aria-hidden="true" /></button>
          )}
        </header>
        {info ? (
          <>
            <p className="em-info"><SeloPS ps={info.ps} />{(info.referencia || info.base) && <span>Modelo de: {info.referencia || info.base}</span>}
              {info.padrao && <span>Padrão: {info.padrao}</span>}{info.nota && <span>{info.nota}</span>}</p>
            <div className="knobs editaveis">
              {params.map((k) => (
                <Knob key={k} mod={modAtivo} param={k} valor={m.p?.[k]} onChange={(v) => mudarParam(modAtivo, k, v)}
                  erro={probMod(modAtivo).some((x) => x.param === k && x.nivel === 'erro')} />
              ))}
            </div>
            <p className="dica">Arraste para cima/baixo, use a roda do mouse ou as setas (Shift = 10). Duplo clique ou Enter para digitar. “padrão” = não mexer na pedaleira; Delete volta ao padrão.</p>
          </>
        ) : m.modelo ? (
          <p className="prob erro">O modelo “{m.modelo}” não existe na V076. Escolha outro.</p>
        ) : (
          <p className="muted">Bloco vazio. Escolha um modelo para ligar.</p>
        )}
      </section>

      <div className="editor-grade">
        <section className="ed-cartao ed-ident" aria-labelledby="id-t">
          <h2 id="id-t" className="titulo-secao">Identificação</h2>
          <div className="campos">
            <label className="campo">
              <span>Slot</span>
              <input type="number" name="slot" min={1} max={160} value={p.slot} disabled={!novo}
                onChange={(e) => alterar((x) => ({ ...x, slot: Number(e.target.value) }), 'slot')} />
              <small>Banco {bancoDe(p.slot)}</small>
            </label>
            <label className="campo">
              <span>Nome no visor</span>
              <input name="nome" value={p.nome} maxLength={16} autoComplete="off" spellCheck={false} translate="no"
                onChange={(e) => alterar((x) => ({ ...x, nome: e.target.value.toUpperCase() }), 'nome')} />
              <small className={p.nome.length > 10 || /[^ -~]/.test(p.nome) ? 'aviso-txt' : undefined}>
                {/[^ -~]/.test(p.nome) ? 'Sem acento nem ç: o visor da pedaleira não mostra. ' : ''}{p.nome.length}/10 recomendados
              </small>
            </label>
            <fieldset className="campo leds">
              <legend>LED</legend>
              <div>
                {LEDS.map((l) => (
                  <label key={l} className="led-op" style={{ '--c': corLed(l) } as React.CSSProperties}>
                    <input type="radio" name="led" value={l} checked={p.led === l} onChange={() => alterar((x) => ({ ...x, led: l }))} />
                    <span>{l}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="campo">
              <span>Categoria</span>
              <select name="categoria" value={p.categoria} onChange={(e) => alterar((x) => ({ ...x, categoria: e.target.value }))}>
                {Object.entries(arq.categorias).filter(([k]) => k !== 'fabrica').map(([k, c]) => <option key={k} value={k}>{c.nome}</option>)}
              </select>
            </label>
            <label className="campo largo">
              <span>Resumo (uma linha)</span>
              <input name="resumo" value={p.resumo} onChange={(e) => alterar((x) => ({ ...x, resumo: e.target.value }), 'resumo')} />
            </label>
            <label className="campo">
              <span>Música</span>
              <input name="musica" value={p.musica?.titulo ?? ''} placeholder="(opcional)"
                onChange={(e) => alterar((x) => ({ ...x, musica: e.target.value || x.musica?.artista ? { titulo: e.target.value, artista: x.musica?.artista ?? '' } : undefined }), 'mus')} />
            </label>
            <label className="campo">
              <span>Artista</span>
              <input name="artista" value={p.musica?.artista ?? ''} placeholder="(opcional)"
                onChange={(e) => alterar((x) => ({ ...x, musica: e.target.value || x.musica?.titulo ? { titulo: x.musica?.titulo ?? '', artista: e.target.value } : undefined }), 'art')} />
            </label>
            <label className="campo">
              <span>Afinação</span>
              <input name="afinacao" value={p.afinacao ?? ''} placeholder="Ex.: Drop C# (ou Pitch −3)"
                onChange={(e) => alterar((x) => ({ ...x, afinacao: e.target.value || undefined }), 'afin')} />
            </label>
            <label className="campo largo">
              <span>Referência</span>
              <input name="referencia" value={p.referencia ?? ''} placeholder="Ex.: solo de 4:18 a 4:48 do vídeo…"
                onChange={(e) => alterar((x) => ({ ...x, referencia: e.target.value || undefined }), 'ref')} />
            </label>
            <label className="campo largo">
              <span>Etiquetas (separe por vírgula)</span>
              <input name="tags" value={(p.tags ?? []).join(', ')}
                onChange={(e) => alterar((x) => ({ ...x, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) }), 'tags')} />
            </label>
          </div>
        </section>

        <section className="ed-cartao ed-tela" aria-labelledby="tl-t">
          <h2 id="tl-t" className="titulo-secao">Tela do preset</h2>
          <Barra rotulo="Preset Vol" valor={p.vol} fracao={p.vol / 100} ajuda={AJUDA_BARRAS.vol}>
            <input type="range" name="vol" className="barra-range" min={0} max={100} value={p.vol} aria-label="Preset Vol"
              onChange={(e) => alterar((x) => ({ ...x, vol: Number(e.target.value) }), 'vol')} />
          </Barra>
          <Barra rotulo="Pan" valor={p.pan} fracao={panFracao(p.pan)} ajuda={AJUDA_BARRAS.pan} centro>
            <select name="pan" className="barra-select" aria-label="Pan" value={p.pan} onChange={(e) => alterar((x) => ({ ...x, pan: e.target.value }))}>
              {PANS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Barra>
          <Barra rotulo="BPM" valor={p.bpm} fracao={bpmFracao(p.bpm)} ajuda={AJUDA_BARRAS.bpm}>
            <input type="range" name="bpm" className="barra-range" min={40} max={300} value={p.bpm} aria-label="BPM"
              onChange={(e) => alterar((x) => ({ ...x, bpm: Number(e.target.value) }), 'bpm')} />
          </Barra>
        </section>
      </div>

      <div className="editor-grade">
        <section className="ed-cartao" aria-labelledby="ctl-t">
          <h2 id="ctl-t" className="titulo-secao">Controles (tela CTRL)</h2>
          <p className="muted">Em branco = o padrão dos seus presets (aparece em cinza). Embaixo de cada campo: o que vai ficar de fato na pedaleira.</p>
          <div className="campos">
            {ORDEM_CONTROLES.map((k) => {
              const ef = efetivos[k];
              return (
                <label key={k} className="campo largo">
                  <span className="tecla" translate="no">{k}</span>
                  <input name={'ctrl-' + k} value={p.controles?.[k] ?? ''} placeholder={arq.controlesPadrao[k] ?? ''} aria-describedby={'ef-' + k}
                    onChange={(e) => alterar((x) => {
                      const c = { ...(x.controles ?? {}) };
                      if (e.target.value) c[k] = e.target.value; else delete c[k];
                      return { ...x, controles: c };
                    }, 'c' + k)} />
                  {ef && (
                    <small id={'ef-' + k} className={'ctrl-efetivo' + (ef.origem === 'pedaleira' ? ' da-pedaleira' : '')}>
                      Na pedaleira: <b translate="no">{ef.texto}</b>{ef.nota ? ` (${ef.nota})` : ''}
                    </small>
                  )}
                </label>
              );
            })}
          </div>
          <p className="sr">Valores efetivos: {ORDEM_CONTROLES.map((k) => `${k} ${ctrl[k] ?? '-'}`).join('; ')}</p>
        </section>

        <section className="ed-cartao" aria-labelledby="pq-t">
          <h2 id="pq-t" className="titulo-secao">Por que assim</h2>
          <label className="campo largo">
            <span>Um motivo por linha</span>
            <textarea name="porque" rows={6} value={p.porque.join('\n')}
              onChange={(e) => alterar((x) => ({ ...x, porque: e.target.value.split('\n') }), 'porque')} />
          </label>
        </section>
      </div>

      <section className="ed-cartao" aria-labelledby="aj-t">
        <h2 id="aj-t" className="titulo-secao">Ajustes rápidos</h2>
        <ListaPares
          itens={p.ajustes ?? []} rotulos={['Se…', 'Faça']} nome="ajuste"
          onChange={(l) => alterar((x) => ({ ...x, ajustes: l }), 'aj')} />
      </section>
      <section className="ed-cartao" aria-labelledby="fo-t">
        <h2 id="fo-t" className="titulo-secao">Fontes</h2>
        <ListaPares
          itens={(p.fontes ?? []).map((f) => [f.t, f.u] as [string, string])} rotulos={['Título', 'Endereço (https://…)']} nome="fonte"
          onChange={(l) => alterar((x) => ({ ...x, fontes: l.map(([t, u]) => ({ t, u })) }), 'fo')} />
      </section>

      {escolhendo && <EscolherModelo mod={escolhendo} atual={p.modulos[escolhendo].modelo} onEscolher={(t) => trocarModelo(escolhendo, t)} onFechar={() => setEscolhendo(null)} />}

      {bloqueio.state === 'blocked' && (
        <ConfirmarSaida onFicar={() => bloqueio.reset()} onSair={() => bloqueio.proceed()} />
      )}
    </div>
  );
}

/** tira linhas vazias e campos vazios antes de gravar */
function limpar(p: Preset): Preset {
  const x = clonar(p);
  x.nome = x.nome.trim();
  x.porque = x.porque.map((t) => t.trim()).filter(Boolean);
  x.ajustes = (x.ajustes ?? []).filter(([a, b]) => a.trim() || b.trim());
  x.fontes = (x.fontes ?? []).filter((f) => f.t.trim() || f.u.trim());
  if (!x.ajustes.length) delete x.ajustes;
  if (!x.fontes.length) delete x.fontes;
  if (x.controles && !Object.keys(x.controles).length) delete x.controles;
  for (const mod of ORDEM) {
    const b = x.modulos[mod];
    if (!b.modelo) x.modulos[mod] = { on: false };
    else if (b.p && !Object.keys(b.p).length) delete b.p;
  }
  return x;
}

function ListaPares({ itens, rotulos, nome, onChange }: { itens: [string, string][]; rotulos: [string, string]; nome: string; onChange: (l: [string, string][]) => void }) {
  const set = (i: number, j: 0 | 1, v: string) => onChange(itens.map((x, n) => (n === i ? (j ? [x[0], v] : [v, x[1]]) : x)));
  return (
    <div className="pares">
      {itens.map((x, i) => (
        <div key={i} className="par">
          <label className="campo"><span className={i ? 'sr' : ''}>{rotulos[0]}</span>
            <input name={`${nome}-${i}-a`} value={x[0]} onChange={(e) => set(i, 0, e.target.value)} /></label>
          <label className="campo"><span className={i ? 'sr' : ''}>{rotulos[1]}</span>
            <input name={`${nome}-${i}-b`} value={x[1]} onChange={(e) => set(i, 1, e.target.value)} /></label>
          <button type="button" className="btn-icone" aria-label={`Remover linha ${i + 1}`} onClick={() => onChange(itens.filter((_, n) => n !== i))}><Trash2 size={18} aria-hidden="true" /></button>
        </div>
      ))}
      <button type="button" className="btn" onClick={() => onChange([...itens, ['', '']])}><Plus size={18} aria-hidden="true" /> Adicionar linha</button>
    </div>
  );
}

function EscolherModelo({ mod, atual, onEscolher, onFechar }: { mod: Modulo; atual?: string; onEscolher: (t: string) => void; onFechar: () => void }) {
  const { base, arq } = useDados();
  const [q, setQ] = useState('');
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current!; d.showModal(); return () => d.close(); }, []);
  const modelos = base.modulos[mod].modelos.filter((m) => !q || casa([m.tela, m.nome, m.referencia, m.base, m.tipo].join(' '), q));
  const usados = (tela: string) => (arq?.presets ?? []).filter((p) => p.modulos[mod]?.modelo === tela).length;
  return (
    <dialog ref={dlg} className={'escolher m-' + mod} aria-labelledby="esc-t" onCancel={(e) => { e.preventDefault(); onFechar(); }}
      onClick={(e) => { if (e.target === dlg.current) onFechar(); }}>
      <header>
        <h2 id="esc-t"><IconeModulo mod={mod} /> Modelos de {mod} <small>{base.modulos[mod].modelos.length} na V076</small></h2>
        <button type="button" className="btn-icone" aria-label="Fechar" onClick={onFechar}><X size={20} aria-hidden="true" /></button>
      </header>
      <label className="campo-busca">
        <Search size={18} aria-hidden="true" /><span className="sr">Filtrar modelos</span>
        <input autoFocus type="search" name="filtro-modelo" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome na tela, marca ou referência (ex.: Mesa, Klon)…" autoComplete="off" />
      </label>
      <ul className="lista-modelos">
        {modelos.map((m) => (
          <li key={m.tela}>
            <button type="button" className={'modelo-op' + (m.tela === atual ? ' atual' : '')} aria-current={m.tela === atual ? 'true' : undefined} onClick={() => onEscolher(m.tela)}>
              <span className="mo-tela" translate="no">{m.tela}</span>
              <span className="mo-ref">{m.referencia || m.base || ''}{m.tipo && <small> · {m.tipo === 'MW' ? 'white-box MW' : m.tipo}</small>}</span>
              <span className="mo-params">{m.params.join(' · ')}</span>
              <span className="mo-pe"><SeloPS ps={m.ps} />{usados(m.tela) > 0 && <small>em {usados(m.tela)} preset{usados(m.tela) > 1 ? 's' : ''}</small>}</span>
            </button>
          </li>
        ))}
        {!modelos.length && <li className="muted">Nada com “{q}”.</li>}
      </ul>
    </dialog>
  );
}

function ConfirmarSaida({ onFicar, onSair }: { onFicar: () => void; onSair: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={dlg} className="confirmar" aria-labelledby="cs-t" onCancel={(e) => { e.preventDefault(); onFicar(); }}>
      <h2 id="cs-t">Sair sem salvar?</h2>
      <p>As mudanças deste preset ainda não foram gravadas.</p>
      <div className="confirmar-botoes">
        <button type="button" className="btn primario" autoFocus onClick={onFicar}>Continuar editando</button>
        <button type="button" className="btn perigo" onClick={onSair}>Sair e descartar</button>
      </div>
    </dialog>
  );
}
