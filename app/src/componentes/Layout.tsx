import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Search, Sun, Moon, CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react';
import { useDados } from '../dados';
import { Paleta } from './Paleta';
import { ErroTentar } from './Pecas';

const ABAS = [
  ['/', 'Painel'],
  ['/presets', 'Presets'],
  ['/comparar', 'Comparar'],
  ['/pedaleira', 'Pedaleira'],
  ['/medir', 'Medir'],
  ['/escutar', 'Escutar'],
  ['/base', 'Base V076'],
  ['/globais', 'Ajustes'],
  ['/guia', 'Guia'],
] as const;

export function Layout() {
  const { erro, estadoSalvo, recarregar } = useDados();
  const [tema, setTema] = useState(() => document.documentElement.dataset.theme || 'dark');
  const [paleta, setPaleta] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    try { localStorage.setItem('mk300-tema', tema); } catch { /* sem armazenamento */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'dark' ? '#16191d' : '#e7eaee');
  }, [tema]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaleta((x) => !x); }
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) && !(e.target as HTMLElement).isContentEditable) { e.preventDefault(); setPaleta(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0); }, [loc.pathname, loc.hash]);

  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <header className="topo">
        <div className="topo-dentro">
          <NavLink to="/" className="marca" aria-label="MK-300, painel inicial">
            <span className="marca-led" aria-hidden="true" />
            <span className="marca-nome">MK-300</span>
            <span className="marca-sub">estúdio de presets · V076</span>
          </NavLink>
          <nav className="abas" aria-label="Seções">
            {ABAS.map(([to, nome]) => (
              <NavLink key={to} to={to} end={to === '/'} className="aba">{nome}</NavLink>
            ))}
          </nav>
          <div className="topo-acoes">
            <span className={'salvo salvo-' + estadoSalvo} role="status" aria-live="polite" title="Anotações e situação dos presets">
              {estadoSalvo === 'salvando' ? <LoaderCircle size={16} aria-hidden="true" className="gira" /> : estadoSalvo === 'erro' ? <TriangleAlert size={16} aria-hidden="true" /> : <CircleCheck size={16} aria-hidden="true" />}
              <span className="sr">{estadoSalvo === 'salvando' ? 'Salvando anotações…' : estadoSalvo === 'erro' ? 'Falha ao salvar anotações' : 'Anotações salvas'}</span>
            </span>
            <button type="button" className="btn-busca" onClick={() => setPaleta(true)} aria-keyshortcuts="Control+K">
              <Search size={18} aria-hidden="true" /><span className="busca-txt">Buscar</span><kbd>Ctrl K</kbd>
            </button>
            <button type="button" className="btn-icone" onClick={() => setTema(tema === 'dark' ? 'light' : 'dark')}
              aria-label={tema === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}>
              {tema === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {erro ? <div className="pagina"><ErroTentar msg={erro} onTentar={recarregar} /></div> : <Outlet />}
      </main>
      {paleta && <Paleta onFechar={() => setPaleta(false)} />}
    </>
  );
}
