// Aba Escutar: ouvir a música de referência e as versões da bancada no MESMO volume, às cegas se quiser, e dar nota.
// As notas vão para meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json, que o Claude lê para ajustar os presets.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Square, Repeat, EyeOff, Eye, Save, Headphones } from 'lucide-react';
import { candidatos, pronto, proximoAlvo, temDuelos, type AlvoEscuta, type Avaliacao, type Duelo, type Manifesto } from '../../shared/escuta';
import { carregarTrecho, Tocador, type Saida } from '../escuta/tocador';
import { Duelos } from '../escuta/Duelos';
import { pad3 } from '../../shared/formato';

type Nivel = 'pouco' | 'certo' | 'muito';
const MARCAS = ['parece a música', 'sem ganho', 'ganho demais', 'embolado', 'abafado', 'estridente', 'chiado', 'fino'];
const NIVEIS: Nivel[] = ['pouco', 'certo', 'muito'];

interface Rascunho { nota: number | null; ganho: Nivel | null; grave: Nivel | null; medio: Nivel | null; agudo: Nivel | null; marcas: string[]; texto: string }
const SAIDA_SALVA = 'mk300-escutar-saida';
const saidaSalva = (): Saida => (localStorage.getItem(SAIDA_SALVA) === 'pedaleira' ? 'pedaleira' : 'pc');
const vazio = (): Rascunho => ({ nota: null, ganho: null, grave: null, medio: null, agudo: null, marcas: [], texto: '' });

function Escolha({ rotulo, valor, mudar }: { rotulo: string; valor: Nivel | null; mudar: (v: Nivel | null) => void }) {
  return (
    <fieldset className="escolha">
      <legend>{rotulo}</legend>
      {NIVEIS.map((n) => (
        <button key={n} type="button" className={'btn pequeno' + (valor === n ? ' ativo' : '')} aria-pressed={valor === n} onClick={() => mudar(valor === n ? null : n)}>{n}</button>
      ))}
    </fieldset>
  );
}

export function Escutar() {
  const [manifesto, setManifesto] = useState<Manifesto | null>(null);
  const [erro, setErro] = useState('');
  const [slot, setSlot] = useState<number | null>(null);
  const [cego, setCego] = useState(false);
  const [semente] = useState(() => Math.floor(Math.random() * 1e9));
  const [tocando, setTocando] = useState<string | null>(null);
  const [saida, setSaida] = useState<Saida>(saidaSalva);
  const [loop, setLoop] = useState(false);
  const [notas, setNotas] = useState<Record<string, Rascunho>>({});
  const [salvo, setSalvo] = useState<Record<string, boolean>>({});
  const [duelos, setDuelos] = useState<Duelo[]>([]);
  const [modo, setModo] = useState<'duelos' | 'notas'>('duelos');
  const [msg, setMsg] = useState('');
  const tocador = useRef<Tocador | null>(null);

  useEffect(() => {
    tocador.current = new Tocador(saidaSalva());
    tocador.current.aoParar = () => setTocando(null);
    fetch('/api/escuta/manifesto').then((r) => r.json()).then((m: Manifesto) => {
      setManifesto(m);
      if (m.alvos.length) setSlot((m.alvos.find(pronto) ?? m.alvos[0]).slot);
    }).catch((e) => setErro(String(e)));
    fetch('/api/escuta/avaliacoes').then((r) => r.json()).then((d: { avaliacoes: Avaliacao[]; duelos?: Duelo[] }) => {
      setDuelos(d.duelos ?? []);
      const n: Record<string, Rascunho> = {}, s: Record<string, boolean> = {};
      for (const a of d.avaliacoes ?? []) {
        const k = `${a.alvo}|${a.real}`;
        n[k] = { nota: a.nota, ganho: a.ganho ?? null, grave: a.grave ?? null, medio: a.medio ?? null, agudo: a.agudo ?? null, marcas: a.marcas ?? [], texto: a.texto ?? '' };
        s[k] = true;
      }
      setNotas(n); setSalvo(s);
    }).catch(() => { /* sem notas de hoje */ });
    return () => tocador.current?.fechar();
  }, []);

  const alvo: AlvoEscuta | undefined = useMemo(() => manifesto?.alvos.find((a) => a.slot === slot), [manifesto, slot]);
  // duelos só com as versões que tocam a mesma frase, todas gravadas neste PC
  const comDuelos = !!alvo && temDuelos(alvo);
  const proximo = alvo && manifesto ? proximoAlvo(manifesto.alvos, duelos, alvo.slot) : null;
  const emDuelos = comDuelos && modo === 'duelos';
  const lista = useMemo(() => (alvo ? candidatos(alvo, cego, semente) : []), [alvo, cego, semente]);

  async function tocar(id: string, arquivo: string, curto?: { inicio: number; duracao: number }) {
    if (tocando === id) { tocador.current?.parar(); setTocando(null); return; }
    try {
      setMsg('');
      const a = await carregarTrecho(arquivo);
      await tocador.current!.tocar(a, { loop, curto });
      setTocando(id);
    } catch (e) { setMsg((e as Error).message); }
  }

  function mudar(k: string, f: (r: Rascunho) => Rascunho) {
    setNotas((n) => ({ ...n, [k]: f(n[k] ?? vazio()) }));
    setSalvo((s) => ({ ...s, [k]: false }));
  }

  async function salvar(real: string, rotulo: string) {
    if (!alvo) return;
    const k = `${alvo.slot}|${real}`;
    const r = notas[k] ?? vazio();
    const corpo = { alvo: alvo.slot, real, rotulo, cego, ...r };
    const resp = await fetch('/api/escuta/avaliacao', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    const j = await resp.json();
    if (!resp.ok) { setMsg(j.erro || 'Não consegui salvar.'); return; }
    setSalvo((s) => ({ ...s, [k]: true }));
    setMsg(`Nota salva em ${j.arquivo}.`);
  }

  return (
    <div className="pagina escutar">
      <header className="cabeca">
        <div>
          <h1>Escutar</h1>
          <p>Compare a guitarra da música com as versões da bancada, todas no <strong>mesmo volume</strong> (o mais alto não ganha só por ser mais alto). Use o seu fone de referência (KZ). No modo às cegas você não sabe qual versão é qual.</p>
        </div>
      </header>

      {erro && <p className="callout atencao">{erro}</p>}
      {manifesto && !manifesto.alvos.length && (
        <div className="callout nota">
          <p>Ainda não há nada para escutar. Falta medir a bancada: o Claude roda <code>referencias/varrer.py medir</code> e depois <code>comparar</code>, depois que você importar a bancada na pedaleira.</p>
        </div>
      )}

      {manifesto && manifesto.alvos.length > 0 && (
        <>
          <div className="escutar-barra">
            <label className="campo">
              <span>Preset</span>
              <select value={slot ?? ''} onChange={(e) => { tocador.current?.parar(); setSlot(+e.target.value); }}>
                {manifesto.alvos.map((a) => <option key={a.slot} value={a.slot}>{pad3(a.slot)} · {a.nome}{pronto(a) ? '' : ' (falta gravar neste PC)'}</option>)}
              </select>
            </label>
            <div className="acoes">
              {comDuelos && (
                <button type="button" className={'btn' + (emDuelos ? ' ativo' : '')} aria-pressed={emDuelos} onClick={() => { tocador.current?.parar(); setTocando(null); setModo(emDuelos ? 'notas' : 'duelos'); }}>1 ou 2?</button>
              )}
              <button type="button" disabled={emDuelos} className={'btn' + (cego ? ' ativo' : '')} aria-pressed={cego} onClick={() => { tocador.current?.parar(); setCego(!cego); }}>
                {cego ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />} Às cegas
              </button>
              <button type="button" className={'btn' + (loop ? ' ativo' : '')} aria-pressed={loop} onClick={() => setLoop(!loop)}>
                <Repeat size={16} aria-hidden="true" /> Repetir
              </button>
              <button type="button" className="btn" onClick={() => { tocador.current?.parar(); setTocando(null); }}>
                <Square size={16} aria-hidden="true" /> Parar
              </button>
            </div>
            <label className="campo">
              <span><Headphones size={14} aria-hidden="true" /> Onde está o fone</span>
              <select value={saida} onChange={(e) => {
                const s = e.target.value as Saida;
                localStorage.setItem(SAIDA_SALVA, s);
                tocador.current?.usarSaida(s); setTocando(null); setSaida(s);
              }}>
                <option value="pc">No PC</option>
                <option value="pedaleira">Na pedaleira</option>
              </select>
            </label>
          </div>
          {msg && <p className="callout nota" role="status">{msg}</p>}

          {alvo && (
            <>
              {!alvo.gosto && <section className="medir-secao">
                <h2>A música</h2>
                {!alvo.referencias.length && <p className="muted">Este preset ainda não tem trecho de referência marcado.</p>}
                <ul className="escutar-refs">
                  {alvo.referencias.map((r) => {
                    const id = `ref:${r.chave}/${r.trecho}`;
                    return (
                      <li key={id} className="passo-card">
                        <div><strong>{r.musica}</strong> <span className="pilula">{r.versao}</span> <span className="pilula">trecho {r.trecho}</span></div>
                        <div className="acoes">
                          <button type="button" className="btn" disabled={r.temAudio === false} onClick={() => tocar(id + ':g', r.guitarra)}>{tocando === id + ':g' ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} Só a guitarra</button>
                          <button type="button" className="btn" disabled={r.temAudio === false} onClick={() => tocar(id + ':m', r.mix)}>{tocando === id + ':m' ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} A música</button>
                          <button type="button" className="btn" disabled={r.temAudio === false} onClick={() => tocar(id + ':r', r.resto)} title="A banda sem a guitarra: toque junto pelo preset">{tocando === id + ':r' ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} Tocar junto (banda sem guitarra)</button>
                        </div>
                        {r.temAudio === false && <p className="muted">Esta música ainda não foi baixada neste PC.</p>}
                      </li>
                    );
                  })}
                </ul>
                <p className="muted">A "guitarra" foi separada da música por computador. Em vídeo ao vivo ela vem com o som da sala: vale como tendência.</p>
              </section>}

              {emDuelos ? (
                <Duelos key={alvo.slot} alvo={alvo} duelos={duelos} semente={semente} tocando={tocando} tocar={tocar}
                  parar={() => { tocador.current?.parar(); setTocando(null); }} aoResponder={(d) => setDuelos((l) => [...l, d])}
                  proximo={proximo && { nome: `${pad3(proximo.slot)} · ${proximo.nome}`, ir: () => { tocador.current?.parar(); setTocando(null); setSlot(proximo.slot); } }} />
              ) : (
              <section className="medir-secao">
                <h2>Versões{cego ? ' (às cegas)' : ''}</h2>
                <p className="muted">{alvo.versoes.some((v) => v.frase)
                  ? <>Todas tocam a <strong>mesma frase</strong> ({alvo.versoes.find((v) => v.frase)!.frase!.replace('-', ' ')}), de uma gravação profissional seca. Não é o solo da música: compare o <strong>timbre</strong>, não as notas.</>
                  : <>Todas tocam o <strong>seu</strong> DI (a gravação seca da aba Medir) passando por cada versão.</>} Escute, compare com a guitarra da música e dê a nota: 10 = igual à música.</p>
                <ul className="escutar-versoes">
                  {lista.map((c) => {
                    const k = `${alvo.slot}|${c.real}`;
                    const r = notas[k] ?? vazio();
                    return (
                      <li key={c.real} className="passo-card">
                        <div className="escutar-topo">
                          <button type="button" className="btn primario" disabled={!c.temAudio} onClick={() => tocar(c.real, c.arquivo)}>
                            {tocando === c.real ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} {c.rotulo}
                          </button>
                          {!c.temAudio && <span className="muted">Falta gravar neste PC</span>}
                          <label className="campo nota">
                            <span>Nota (0–10)</span>
                            <input type="number" min={0} max={10} step={1} value={r.nota ?? ''} onChange={(e) => mudar(k, (x) => ({ ...x, nota: e.target.value === '' ? null : Math.max(0, Math.min(10, Math.round(+e.target.value))) }))} />
                          </label>
                        </div>
                        <div className="escolhas">
                          <Escolha rotulo="Ganho" valor={r.ganho} mudar={(v) => mudar(k, (x) => ({ ...x, ganho: v }))} />
                          <Escolha rotulo="Grave" valor={r.grave} mudar={(v) => mudar(k, (x) => ({ ...x, grave: v }))} />
                          <Escolha rotulo="Médio" valor={r.medio} mudar={(v) => mudar(k, (x) => ({ ...x, medio: v }))} />
                          <Escolha rotulo="Agudo" valor={r.agudo} mudar={(v) => mudar(k, (x) => ({ ...x, agudo: v }))} />
                        </div>
                        <div className="marcas" role="group" aria-label="Marque o que ouviu">
                          {MARCAS.map((m) => (
                            <label key={m} className="marca-chk">
                              <input type="checkbox" checked={r.marcas.includes(m)} onChange={(e) => mudar(k, (x) => ({ ...x, marcas: e.target.checked ? [...x.marcas, m] : x.marcas.filter((y) => y !== m) }))} /> {m}
                            </label>
                          ))}
                        </div>
                        <label className="campo">
                          <span>Comentário (do seu jeito)</span>
                          <textarea rows={2} value={r.texto} onChange={(e) => mudar(k, (x) => ({ ...x, texto: e.target.value }))} />
                        </label>
                        <div className="acoes">
                          <button type="button" className="btn" onClick={() => salvar(c.real, c.rotulo)} disabled={salvo[k]}>
                            <Save size={16} aria-hidden="true" /> {salvo[k] ? 'Salvo' : 'Salvar nota'}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
