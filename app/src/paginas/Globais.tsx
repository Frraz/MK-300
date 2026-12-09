import { Link } from 'react-router-dom';
import { rolarPara } from '../rolar';

// Conferido com os docs 04 e 10 e com os prints da V076.
const GLOBAIS: { t: string; id: string; itens: [string, string, string, string][] }[] = [
  { t: 'Na tela de cada preset', id: 'preset', itens: [
    ['Preset Vol', '0–100', 'O volume deste preset. Serve para igualar os timbres entre si.', 'Bases em 60, solos em 65–68 (2–3 dB acima). Iguale tocando no volume real.'],
    ['Pan', 'L … C … R', 'Coloca o som mais para a esquerda ou para a direita no estéreo.', 'Deixe em C. Só faz sentido mexer se você usa as duas saídas (L e R) em estéreo.'],
    ['BPM', 'número, com TAP', 'O andamento do preset. Ele muda o som quando um delay ou modulação está com Sync On: a divisão do delay (1/4, 1/8D…) segue este BPM.', 'Não muda nada nos presets sem Sync. Nos que têm delay sincronizado, pise TAP no andamento da música.'],
  ] },
  { t: 'Glob → TAIL', id: 'tail', itens: [
    ['Delay', 'OFF / Auto / Force', 'O que acontece com as repetições do delay quando você troca de preset ou desliga o bloco.', 'Auto. As repetições terminam naturalmente em vez de cortar.'],
    ['Reverb', 'OFF / Auto / Force', 'O mesmo, para o reverb.', 'Auto. Essencial na igreja: o pad não "corta" ao trocar de parte.'],
  ] },
  { t: 'Glob → PEDAL-1 e PEDAL-2', id: 'pedal', itens: [
    ['A/B Convert', 'OFF / ON', 'Liga o toe switch: pisar forte na ponta do Pedal 1 alterna entre A e B.', 'ON (padrão de fábrica). Seus presets usam A = volume e B = wah; sem isso o toe switch não funciona.'],
    ['Sync', 'OFF / ON', 'ON: ao trocar de preset, a pedaleira lê na hora a posição real do pedal. OFF: vale o valor salvo no preset até você mexer no pedal.', 'OFF (padrão). Ligue se você deixa o pedal como volume geral e quer que o volume não "pule" ao trocar de preset.'],
    ['Pedal State', 'A / B', 'Atalho para alternar A/B no preset atual. Não é uma configuração global.', 'Não precisa mexer.'],
    ['P1 / P2 Toe Switch', 'None / Resume / Disable', 'O que acontece com os blocos ao alternar A/B. Resume liga o bloco do novo estado e devolve o anterior ao estado salvo no preset.', 'Resume (padrão): em B o wah liga e o volume continua ligado; voltando para A, o wah desliga.'],
  ] },
  { t: 'Glob → OTHER', id: 'other', itens: [
    ['RCH', 'Nor / Dry / NoCAB', 'O que sai pelo canal direito (R). Nor = estéreo normal; Dry = R sai seco; NoCAB = R sai sem o CAB.', 'Nor. Os outros servem para mandar um sinal separado para gravar ou para um amp de verdade.'],
    ['USB Audio', 'NOR / NO / RESAMPLE / DRY', 'Como o áudio do USB funciona. NOR = o áudio do celular/PC volta junto com a guitarra; NO = sem esse retorno; RESAMPLE = re-amp; DRY = você ouve com efeito e grava seco.', 'NOR com o celular. NO para gravar na DAW (evita ouvir em dobro).'],
    ['BT&USB VOL', '0–100', 'Volume da música que chega por Bluetooth/USB (backing tracks).', 'Ajuste para a música de fundo ficar abaixo da guitarra.'],
    ['USB REC VOL', '0–100 (50 = 0 dB)', 'Volume da gravação pelo USB.', '50. Mude só se a gravação ficar baixa ou estourando.'],
  ] },
  { t: 'Aba EQ (EQ global)', id: 'eq', itens: [
    ['EQ global', 'liga/desliga · LC · HC · 4 bandas (Freq · Q · Gain)', 'Um equalizador no fim de tudo, que vale para todos os presets. Serve para corrigir o lugar (PA, fone, amp), não o timbre.', 'Comece desligado. Se em algum lugar tudo soar embolado ou agudo, ligue e corrija lá: ex.: LC em 80 Hz, ou uma banda em 4.0k com −2 dB. Exporte cada ajuste (Share EQ) com o nome do lugar.'],
  ] },
  { t: 'Looper e Drum', id: 'looper', itens: [
    ['Looper', 'Rec/Play Vol · Auto Rec · POS · Drum Sync', 'Gravador de loop para praticar por cima.', 'Padrão. POS = HEAD se quiser que o loop passe pelo timbre do preset atual.'],
    ['Drum', 'VOL · Drum BPM · Bpm Sync', 'Bateria eletrônica. Tem BPM próprio; com Bpm Sync on, segue o BPM do preset.', 'Para praticar: Bpm Sync on, assim o delay e a bateria andam juntos.'],
  ] },
];

export function Globais() {
  return (
    <div className="pagina globais">
      <header className="cabeca">
        <div>
          <h1>Ajustes globais e do preset</h1>
          <p>O que cada opção das abas do app faz e como deixar na sua pedaleira. O que está em Glob e EQ vale para todos os presets: ajuste uma vez.</p>
        </div>
      </header>
      <nav className="indice-chips" aria-label="Seções">
        {GLOBAIS.map((g) => <a key={g.id} className="chip" href={'#gl-' + g.id} onClick={(e) => { e.preventDefault(); rolarPara('gl-' + g.id); }}>{g.t}</a>)}
      </nav>
      {GLOBAIS.map((g) => (
        <section key={g.id} id={'gl-' + g.id} className="gl" aria-labelledby={'glt-' + g.id}>
          <h2 id={'glt-' + g.id} className="titulo-secao">{g.t}</h2>
          <div className="gl-grade">
            {g.itens.map(([nome, faixa, oque, rec]) => (
              <div key={nome} className="gl-item">
                <h3>{nome} <small>{faixa}</small></h3>
                <p>{oque}</p>
                <p className="rec"><b>Na sua:</b> {rec}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="callout nota">
        <p>Depois de atualizar o firmware, confira esta página de novo: as atualizações podem voltar o GLOB ao padrão. Também existem ajustes que ficam só na pedaleira (Input Gain, Global BPM, afinador); estão no <Link to="/guia/10-configuracoes-globais">capítulo 10</Link>.</p>
      </div>
    </div>
  );
}
