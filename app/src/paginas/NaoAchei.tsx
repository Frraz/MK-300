import { Link } from 'react-router-dom';
import { Vazio } from '../componentes/Pecas';

export function NaoAchei() {
  return (
    <div className="pagina">
      <Vazio titulo="Página não encontrada">
        <p>Esse endereço não existe no app. Volte para o <Link to="/">painel</Link> ou abra os <Link to="/presets">presets</Link>.</p>
      </Vazio>
    </div>
  );
}
