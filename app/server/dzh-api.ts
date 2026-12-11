// Rotas da pedaleira (.dzh). Montadas pelo plugin em api.ts.
// Política de arquivos (11/12/2026): só fica o necessário.
//   backup/   UM Share all, o estado atual da pedaleira. Guardar um novo manda o anterior para a lixeira.
//   gerados/  só o último arquivo completo montado (o app refaz quando quiser; fora do git).
//   referencia/fabrica-mk300-am4.bin  os 160 presets de fábrica (baixa como .adzh em /api/dzh/fabrica).
//   GET  /api/dzh/arquivos            lista amostras, backups e gerados
//   GET  /api/dzh/ler?arquivo=…       lê um .dzh/.adzh da pasta dzh/ e compara com a ficha
//   POST /api/dzh/ler                 idem, com o arquivo enviado pelo navegador ({ nome, base64 })
//   POST /api/dzh/backup              { base64 } → guarda um Share all enviado como o backup atual (o anterior vai para a lixeira)
//   GET  /api/dzh/fabrica             baixa os presets de fábrica como MK300-fabrica-AM4.adzh
//   GET  /api/dzh/previa              para cada preset da ficha: pronto / confira / bloqueado (e por quê)
//   GET  /api/dzh/preset/:slot        baixa o .dzh de um preset (409 + motivos se bloqueado); não grava em disco
//   POST /api/dzh/lote                { backup, slots[] } → arquivo completo com SÓ esses slots trocados (substitui o anterior em gerados/)
//   GET  /api/dzh/baixar?arquivo=…    baixa um arquivo gerado
import fs from 'node:fs';
import path from 'node:path';
import type { ArquivoPresets, BaseDB, Preset } from '../shared/tipos.ts';
import { TAM, lerPreset, lerVarios, type PresetDzh } from '../shared/dzh.ts';
import { presetParaDzh, dzhParaPreset, compararComFicha, montarLote, SLOTS, type Gerado } from '../shared/dzh-mapa.ts';
import { pad3, ehFabrica } from '../shared/formato.ts';
import { paraLixeira } from './lixeira.ts';

type Res = { statusCode: number; setHeader(k: string, v: string): void; end(d?: unknown): void };

/** Nome amigável de um arquivo da pasta dzh/:
 *  "amostras/9_CL CLASSIC.dzh" → "009 CL CLASSIC (exportado da pedaleira)";
 *  "gerados/019-RF-THRASH.dzh" → "019 RF THRASH (gerado pelo app)";
 *  "gerados/MK300_AllPresets-20261208-061507-slots-009-017.adzh" → "Arquivo completo de 08/12/2026 às 03:15 (slots 009–017)". */
export function rotuloArquivo(rel: string): string {
  const nome = rel.split('/').pop() ?? rel;
  const pasta = rel.includes('/') ? rel.split('/')[0] : '';
  const lote = nome.match(/^MK300_AllPresets-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})-slots-(\d{3})(?:-(\d{3}))?\.adzh$/i);
  if (lote) {
    // o carimbo do nome é em UTC (toISOString): mostra na hora deste computador
    const d = new Date(Date.UTC(+lote[1], +lote[2] - 1, +lote[3], +lote[4], +lote[5], +lote[6]));
    const quando = `${d.toLocaleDateString('pt-BR')} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    return `Arquivo completo de ${quando} (${lote[8] ? `slots ${lote[7]}–${lote[8]}` : `slot ${lote[7]}`})`;
  }
  const um = nome.match(/^0*(\d{1,3})[ _-](.+)\.dzh$/i);
  if (um) return `${pad3(+um[1])} ${um[2].replace(/[-_]+/g, ' ').trim()} (${pasta === 'gerados' ? 'gerado pelo app' : 'exportado da pedaleira'})`;
  return nome;
}

export function criarDzh(raiz: string, ler: <T>(f: string) => T, P: { presets: string; base: string }) {
  const D = {
    raiz: path.join(raiz, 'dzh'),
    amostras: path.join(raiz, 'dzh', 'amostras'),
    backup: path.join(raiz, 'dzh', 'backup'),
    gerados: path.join(raiz, 'dzh', 'gerados'),
    referencia: path.join(raiz, 'dzh', 'referencia'),
  };
  const lista = (dir: string, ext: RegExp) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => ext.test(f)) : []);
  const carimbo = () => new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

  /** caminho seguro dentro de dzh/ (sem "..") */
  function dentro(rel: string): string {
    const f = path.resolve(D.raiz, rel);
    if (!f.startsWith(D.raiz + path.sep)) throw new Error('Caminho fora da pasta dzh.');
    if (!fs.existsSync(f)) throw new Error('Arquivo não encontrado: ' + rel);
    return f;
  }

  /** Backups completos, o mais novo primeiro. A data e a hora vêm do NOME ("2026-12-08 00h29 …"), porque o
   *  relógio do Windows erra com o dual boot; sem data no nome, vale a data do arquivo. */
  function backups() {
    return lista(D.backup, /\.(adzh|dzh|bin)$/i)
      .map((f) => {
        const st = fs.statSync(path.join(D.backup, f));
        const m = f.match(/(\d{4})-(\d{2})-(\d{2})(?:[ _]+(\d{1,2})h(\d{2}))?/);
        const data = m ? new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0) : st.mtime;
        const dia = data.toLocaleDateString('pt-BR');
        const quando = m ? (m[4] ? `${dia} às ${m[4].padStart(2, '0')}:${m[5]}` : dia) : `${dia} às ${data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} (data do arquivo)`;
        return { arquivo: 'backup/' + f, data: data.toISOString(), quando, rotulo: 'Share all de ' + quando, tamanho: st.size };
      })
      .filter((b) => b.tamanho >= SLOTS * TAM)
      .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : a.arquivo < b.arquivo ? 1 : -1));
  }

  /** Agora, ou 1 minuto depois do backup mais novo se o relógio (dual boot) estiver atrasado. */
  function depoisDoMaisNovo(atuais: ReturnType<typeof backups>): Date {
    const agora = new Date();
    return atuais[0] && new Date(atuais[0].data) >= agora ? new Date(new Date(atuais[0].data).getTime() + 60_000) : agora;
  }
  /** "AAAA-MM-DD HHhMM MK300_AllPresets.adzh", sem repetir um nome que já existe. */
  function nomeBackup(quando: Date): string {
    const p2 = (n: number) => String(n).padStart(2, '0');
    for (;;) {
      const nome = `${quando.getFullYear()}-${p2(quando.getMonth() + 1)}-${p2(quando.getDate())} ${p2(quando.getHours())}h${p2(quando.getMinutes())} MK300_AllPresets.adzh`;
      if (!fs.existsSync(path.join(D.backup, nome))) return nome;
      quando = new Date(quando.getTime() + 60_000);
    }
  }
  /** Fica só o backup atual: os outros arquivos da pedaleira em backup/ vão para a lixeira. */
  function limparBackups(fica: string) {
    for (const f of lista(D.backup, /\.(adzh|dzh|bin)$/i)) if (f !== fica) paraLixeira(path.join(D.backup, f), path.join(D.raiz, '.lixeira'));
  }

  /** Presets reais para copiar valores escondidos: exportações avulsas, depois o backup mais novo, depois a fábrica. */
  function moldes(): PresetDzh[] {
    const out: PresetDzh[] = [];
    for (const f of lista(D.amostras, /\.dzh$/i)) {
      const b = new Uint8Array(fs.readFileSync(path.join(D.amostras, f)));
      if (b.length === TAM) out.push(lerPreset(b));
    }
    const bk = backups()[0];
    if (bk) out.push(...lerVarios(new Uint8Array(fs.readFileSync(path.join(D.raiz, bk.arquivo)))).presets);
    const fab = path.join(D.referencia, 'fabrica-mk300-am4.bin');
    if (fs.existsSync(fab)) out.push(...lerVarios(new Uint8Array(fs.readFileSync(fab))).presets);
    return out;
  }
  const baseMolde = () => new Uint8Array(fs.readFileSync(path.join(D.referencia, 'molde-base.dzh')));

  function gerar(p: Preset, arq: ArquivoPresets, db: BaseDB, cache?: { moldes: PresetDzh[]; base: Uint8Array }): Gerado {
    const c = cache ?? { moldes: moldes(), base: baseMolde() };
    return presetParaDzh(db, p, c.base, c.moldes, arq.controlesPadrao);
  }
  const nomeArquivo = (p: Preset) => `${pad3(p.slot)}-${p.nome.replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '')}.dzh`;

  /** Lê bytes (preset avulso ou backup completo) e compara cada slot com a ficha. */
  function analisar(bytes: Uint8Array, nome: string) {
    const db = ler<BaseDB>(P.base);
    const arq = ler<ArquivoPresets>(P.presets);
    if (bytes.length === TAM) {
      const lido = dzhParaPreset(db, bytes);
      // avulso não guarda o número do slot: tenta pelo nome do arquivo ("12_CL AMBIENT.dzh") e depois pelo nome do preset
      const n = Number((nome.match(/^0*(\d{1,3})[ _-]/) ?? [])[1]);
      const ficha = arq.presets.find((p) => p.slot === n && p.nome === lido.nome) ?? arq.presets.find((p) => p.nome === lido.nome) ?? arq.presets.find((p) => p.slot === n);
      return { tipo: 'avulso' as const, itens: [{ slot: ficha?.slot ?? (n || null), lido, diferencas: ficha ? compararComFicha(lido, ficha) : null }] };
    }
    const { presets, sobra } = lerVarios(bytes);
    if (presets.length !== SLOTS) throw new Error(`Esperava ${SLOTS} presets (backup completo) ou 1 preset de ${TAM} bytes; este arquivo tem ${bytes.length} bytes.`);
    const itens = presets.map((pr, i) => {
      const slot = i + 1;
      const lido = dzhParaPreset(db, pr.bruto);
      const ficha = arq.presets.find((p) => p.slot === slot);
      return { slot, lido, diferencas: ficha ? compararComFicha(lido, ficha) : null };
    });
    return { tipo: 'completo' as const, fim: new TextDecoder().decode(sobra), itens };
  }

  function binario(res: Res, bytes: Uint8Array, nome: string) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${nome}"`);
    res.end(Buffer.from(bytes));
  }

  return {
    arquivos() {
      const amostras = lista(D.amostras, /\.(dzh|adzh)$/i).map((f) => 'amostras/' + f);
      const gerados = lista(D.gerados, /\.(dzh|adzh)$/i).map((f) => 'gerados/' + f).sort().reverse();
      const bks = backups();
      return {
        amostras, backups: bks, gerados,
        /** backups a mais na pasta (alguém soltou à mão): guardar um Share all pelo app limpa */
        sobrando: Math.max(0, bks.length - 1),
        fabrica: fs.existsSync(path.join(D.referencia, 'fabrica-mk300-am4.bin')),
        /** todos os arquivos com um nome que o guitarrista entende: backups, exportados da pedaleira, gerados */
        itens: [
          ...bks.map((b) => ({ arquivo: b.arquivo, tipo: 'backup' as const, rotulo: b.rotulo })),
          ...amostras.map((a) => ({ arquivo: a, tipo: 'amostra' as const, rotulo: rotuloArquivo(a) })).sort((a, b) => (a.rotulo < b.rotulo ? -1 : 1)),
          ...gerados.map((g) => ({ arquivo: g, tipo: 'gerado' as const, rotulo: rotuloArquivo(g) })),
        ],
      };
    },
    lerDaPasta(rel: string) {
      const f = dentro(rel);
      return analisar(new Uint8Array(fs.readFileSync(f)), path.basename(f));
    },
    lerEnviado(nome: string, base64: string) {
      return analisar(new Uint8Array(Buffer.from(base64, 'base64')), nome);
    },
    /** Guarda um Share all enviado pelo navegador na pasta de backups, como o backup mais novo.
     *  Nome "AAAA-MM-DD HHhMM MK300_AllPresets.adzh" com a hora de agora; se o relógio (dual boot) der uma hora
     *  anterior ao backup mais novo, usa 1 minuto depois dele, para este passar a ser o backup em uso. */
    guardarBackup(base64: string) {
      const bytes = Buffer.from(base64, 'base64');
      if (bytes.length < SLOTS * TAM || lerVarios(new Uint8Array(bytes)).presets.length !== SLOTS)
        return { ok: false, erro: `Isto não é um Share all completo (${SLOTS} presets). Guarde só o arquivo .adzh exportado com Share all.` };
      const atuais = backups();
      const igual = atuais.find((b) => fs.readFileSync(path.join(D.raiz, b.arquivo)).equals(bytes));
      if (igual) {
        // o mesmo conteúdo de um backup que já está na pasta: ele vira o atual, com a hora de agora no nome
        const de = path.join(D.raiz, igual.arquivo);
        const para = path.join(D.backup, nomeBackup(depoisDoMaisNovo(atuais.filter((b) => b !== igual))));
        if (igual !== atuais[0]) fs.renameSync(de, para);
        const fica = igual === atuais[0] ? path.basename(de) : path.basename(para);
        limparBackups(fica);
        const b = backups().find((x) => x.arquivo === 'backup/' + fica)!;
        return { ok: true, arquivo: b.arquivo, rotulo: b.rotulo, jaExistia: true };
      }
      const nome = nomeBackup(depoisDoMaisNovo(atuais));
      fs.mkdirSync(D.backup, { recursive: true });
      fs.writeFileSync(path.join(D.backup, nome), bytes);
      limparBackups(nome);
      const novo = backups().find((b) => b.arquivo === 'backup/' + nome)!;
      return { ok: true, arquivo: novo.arquivo, rotulo: novo.rotulo, jaExistia: false };
    },
    previa() {
      const db = ler<BaseDB>(P.base);
      const arq = ler<ArquivoPresets>(P.presets);
      const cache = { moldes: moldes(), base: baseMolde() };
      return arq.presets.filter((p) => !ehFabrica(p)).map((p) => {
        const g = gerar(p, arq, db, cache);
        return { slot: p.slot, nome: p.nome, bloqueado: g.bloqueado, avisos: g.avisos };
      });
    },
    baixarPreset(res: Res, slot: number) {
      const db = ler<BaseDB>(P.base);
      const arq = ler<ArquivoPresets>(P.presets);
      const p = arq.presets.find((x) => x.slot === slot);
      if (!p) return { erro: 'Esse slot não tem preset.', codigo: 404 };
      const g = gerar(p, arq, db);
      if (g.bloqueado) return { erro: 'Este preset ainda não pode ser gerado.', avisos: g.avisos, codigo: 409 };
      binario(res, g.bytes, nomeArquivo(p));
      return null;
    },
    lote(corpo: { backup?: string; slots?: number[] }) {
      const db = ler<BaseDB>(P.base);
      const arq = ler<ArquivoPresets>(P.presets);
      if (!corpo?.backup) throw new Error('Escolha o backup (Share all presets) que vai servir de base.');
      if (!Array.isArray(corpo.slots) || !corpo.slots.length) throw new Error('Escolha pelo menos um preset.');
      const backup = new Uint8Array(fs.readFileSync(dentro(corpo.backup)));
      const cache = { moldes: moldes(), base: baseMolde() };
      const novos: { slot: number; bytes: Uint8Array }[] = [];
      const bloqueados: { slot: number; nome: string; avisos: Gerado['avisos'] }[] = [];
      const avisos: Record<number, Gerado['avisos']> = {};
      for (const slot of corpo.slots) {
        const p = arq.presets.find((x) => x.slot === slot);
        if (!p) throw new Error(`O slot ${slot} não tem preset na ficha.`);
        if (ehFabrica(p)) throw new Error(`O slot ${slot} é preset de fábrica: ele já está na pedaleira.`);
        const g = gerar(p, arq, db, cache);
        if (g.bloqueado) { bloqueados.push({ slot, nome: p.nome, avisos: g.avisos }); continue; }
        novos.push({ slot, bytes: g.bytes });
        avisos[slot] = g.avisos;
      }
      if (bloqueados.length) return { ok: false, erro: 'Alguns presets ainda não podem ser gerados. Tire-os da seleção.', bloqueados };
      const lote = montarLote(backup, novos);
      fs.mkdirSync(D.gerados, { recursive: true });
      // só o último fica: os arquivos de gerados/ são refeitos pelo app quando precisar
      for (const f of lista(D.gerados, /\.(dzh|adzh)$/i)) fs.unlinkSync(path.join(D.gerados, f));
      const faixa = lote.mudam.length === 1 ? pad3(lote.mudam[0]) : `${pad3(lote.mudam[0])}-${pad3(lote.mudam[lote.mudam.length - 1])}`;
      const nome = `MK300_AllPresets-${carimbo()}-slots-${faixa}.adzh`;
      fs.writeFileSync(path.join(D.gerados, nome), lote.bytes);
      return {
        ok: true, arquivo: 'gerados/' + nome, mudam: lote.mudam.map((s) => ({ slot: s, nome: arq.presets.find((p) => p.slot === s)!.nome })),
        iguais: lote.iguais, backup: corpo.backup, avisos,
      };
    },
    /** Os 160 presets de fábrica (conjunto AM4), no formato do Share all. */
    baixarFabrica(res: Res) {
      binario(res, new Uint8Array(fs.readFileSync(path.join(D.referencia, 'fabrica-mk300-am4.bin'))), 'MK300-fabrica-AM4.adzh');
    },
    baixar(res: Res, rel: string) {
      const f = dentro(rel);
      binario(res, new Uint8Array(fs.readFileSync(f)), path.basename(f));
    },
  };
}
