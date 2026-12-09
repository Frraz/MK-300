import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** rola até o elemento do #hash quando a página abre (ou o hash muda) e pisca o destino */
export function useRolarParaHash(pronto = true) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash || !pronto) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      el.scrollIntoView({ behavior: semMovimento() ? 'auto' : 'smooth', block: 'start' });
      el.classList.add('piscar');
      window.setTimeout(() => el.classList.remove('piscar'), 1200);
    }, 30);
    return () => window.clearTimeout(t);
  }, [hash, pronto]);
}

export function rolarPara(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: semMovimento() ? 'auto' : 'smooth', block: 'start' });
  el.classList.add('piscar');
  window.setTimeout(() => el.classList.remove('piscar'), 1200);
}
