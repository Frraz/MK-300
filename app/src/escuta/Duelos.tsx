// Duelos: "Qual parece mais com a música: 1 ou 2?". Sem nomes até responder todos os pares.
import { useMemo, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { eliminatoria, emPalavras, faltam, montarDuelos, placar, realDe, respondidos, type AlvoEscuta, type Duelo, type Escolha } from '../../shared/escuta';

interface Props {
  alvo: AlvoEscuta;
  duelos: Duelo[];
  semente: number;
  tocando: string | null;
  tocar: (id: string, arquivo: string, curto?: { inicio: number; duracao: number }) => void;
  parar: () => void;
  aoResponder: (d: Duelo) => void;
  /** nome do próximo alvo com perguntas e como ir para ele */
  proximo?: { nome: string; ir: () => void } | null;
}

export function Duelos({ alvo, duelos, semente, tocando, tocar, parar, aoResponder, proximo }: Props) {
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const versoes = useMemo(() => new Map(alvo.versoes.map((v) => [realDe(v), v])), [alvo]);
  const reais = useMemo(() => [...versoes.keys()], [versoes]);
  const pares = useMemo(() => montarDuelos(reais, semente), [reais, semente]);
  const feitos = respondidos(duelos, alvo.slot, reais);
  const pendentes = faltam(pares, feitos);
  const ref = alvo.gosto ? null : alvo.referencias[0];
  const el = alvo.eliminatoria ? eliminatoria(alvo, duelos) : null;
  const par = el ? el.par : pendentes[0];
  const [numero, total] = el ? [el.feitas + 1, el.total] : [feitos.length + 1, pares.length];

  async function responder(escolha: Escolha) {
    if (!par || salvando) return;
    parar();
    setSalvando(true);
    setErro('');
    try {
      const r = await fetch('/api/escuta/duelo', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ alvo: alvo.slot, ...par, escolha }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || 'Não consegui salvar.');
      aoResponder(j.duelo);
    } catch (e) { setErro((e as Error).message); }
    setSalvando(false);
  }

  const botao = (id: string, rotulo: string, arquivo: string, curto?: { inicio: number; duracao: number }) => (
    <button type="button" className="btn" onClick={() => tocar(id, arquivo, curto)}>
      {tocando === id ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} {rotulo}
    </button>
  );

  return (
    <section className="medir-secao">
      <h2>{ref ? 'Qual parece mais com a música?' : 'De qual você gosta mais?'}</h2>
      {par ? (
        <div className="passo-card">
          <p><strong>Pergunta {numero} de {total}.</strong> {ref
            ? <>Ouça a música, depois o 1 e o 2, quantas vezes quiser. As notas tocadas são outras: compare só o <strong>jeito do som</strong>.</>
            : <>Ouça o 1 e o 2, quantas vezes quiser, e escolha o que você <strong>gostaria de tocar</strong>. Aqui não há música para imitar.</>} Os nomes aparecem no final.</p>
          <div className="acoes">
            {ref && botao('duelo:musica', 'Guitarra da música', ref.guitarra, ref.curto)}
            {botao('duelo:1', 'Som 1', versoes.get(par.lado1)!.arquivo)}
            {botao('duelo:2', 'Som 2', versoes.get(par.lado2)!.arquivo)}
          </div>
          <p>{ref ? 'Mais parecido com a música:' : 'Gosto mais:'}</p>
          <div className="acoes">
            <button type="button" className="btn primario" disabled={salvando} onClick={() => responder('1')}>É o 1</button>
            <button type="button" className="btn primario" disabled={salvando} onClick={() => responder('2')}>É o 2</button>
            <button type="button" className="btn" disabled={salvando} onClick={() => responder('nao-sei')}>Não sei</button>
          </div>
        </div>
      ) : el ? (
        <div className="passo-card">
          <p><strong>Pronto, respostas salvas.</strong> Ficou: <strong>{versoes.get(el.campeao)!.nome}</strong>.</p>
          {proximo ? <div className="acoes"><button type="button" className="btn primario" onClick={proximo.ir}>Próximas perguntas: {proximo.nome}</button></div> : <p className="muted">Avise o Claude que terminou.</p>}
        </div>
      ) : (
        <div className="passo-card">
          <p><strong>Pronto, respostas salvas.</strong> {ref ? 'Da mais parecida para a menos:' : 'Da sua preferida para a última:'}</p>
          <ol>
            {placar(reais, feitos).map(({ real, pontos }) => {
              const v = versoes.get(real)!;
              return (
                <li key={real}>
                  <strong>{v.letra} · {v.nome}</strong> ({String(pontos).replace('.', ',')} de {reais.length - 1} pontos)
                  {v.diferenca && <span className="muted"> Pela medida do computador: {emPalavras(v.diferenca)}.</span>}
                </li>
              );
            })}
          </ol>
          <p className="muted">Cada vitória vale 1 ponto; "não sei" vale meio para cada lado. {proximo ? '' : 'Avise o Claude que terminou.'}</p>
          {proximo && <div className="acoes"><button type="button" className="btn primario" onClick={proximo.ir}>Próximas perguntas: {proximo.nome}</button></div>}
        </div>
      )}
      {erro && <p className="callout atencao" role="alert">{erro}</p>}
    </section>
  );
}
