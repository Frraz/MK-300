// Os documentos do guia, lidos direto dos .md da pasta (editou um .md, o app atualiza na hora).
const brutos = {
  ...import.meta.glob(['../../README.md', '../../start.md', '../../stop.md'], { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../docs/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../templates/*.md', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../../meus-timbres/LEIA-ME.md', { query: '?raw', import: 'default', eager: true }),
} as Record<string, string>;

export interface Doc { id: string; caminho: string; titulo: string; num: string; nome: string; grupo: string; md: string; titulos: { n: number; t: string }[] }

export const GRUPOS = ['Começo', 'Recursos da pedaleira', 'Firmware e presets', 'Criar e organizar timbres', 'Referência', 'Modelos para preencher'] as const;

function grupoDe(id: string, pasta: string) {
  if (pasta === 'templates') return 'Modelos para preencher';
  if (['README', 'LEIA-ME', 'start', 'stop'].includes(id) || /^0[0-3]/.test(id)) return 'Começo';
  if (/^0[4-9]|^1[01]/.test(id)) return 'Recursos da pedaleira';
  if (/^1[23]/.test(id)) return 'Firmware e presets';
  if (/^1[45]/.test(id)) return 'Criar e organizar timbres';
  return 'Referência';
}

export function dividirTitulo(t: string) {
  const m = t.match(/^(\d+[a-z]?)\s*[.·—–-]\s*(.+)$/);
  return m ? { num: m[1], nome: m[2] } : { num: '', nome: t };
}

export const DOCS: Doc[] = Object.entries(brutos)
  .map(([caminho, md]) => {
    const partes = caminho.split('/');
    const arquivo = partes.pop()!;
    const pasta = partes.pop()!;
    const id = arquivo.replace(/\.md$/, '');
    let titulo = md.match(/^#\s+(.+)$/m)?.[1].trim() ?? id;
    if (id === 'README') titulo = 'Início do guia';
    if (id === 'LEIA-ME') titulo = 'Meus timbres: como usar a pasta';
    const { num, nome } = dividirTitulo(titulo);
    const titulos = [...md.replace(/```[\s\S]*?```/g, '').matchAll(/^(#{2,3})\s+(.+)$/gm)].map((x) => ({
      n: x[1].length,
      t: x[2].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`_]/g, '').trim(),
    }));
    return { id, caminho: pasta === '..' ? arquivo : pasta + '/' + arquivo, titulo, num, nome, grupo: grupoDe(id, pasta), md, titulos };
  })
  .sort((a, b) => {
    const ga = GRUPOS.indexOf(a.grupo as (typeof GRUPOS)[number]), gb = GRUPOS.indexOf(b.grupo as (typeof GRUPOS)[number]);
    if (ga !== gb) return ga - gb;
    const ordem = (d: Doc) => (d.id === 'README' ? '0' : d.id === 'LEIA-ME' ? '~' : d.id);
    return ordem(a) < ordem(b) ? -1 : ordem(a) > ordem(b) ? 1 : 0;
  });

export const docPorId = new Map(DOCS.map((d) => [d.id, d]));

export function slug(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]+>/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
}
